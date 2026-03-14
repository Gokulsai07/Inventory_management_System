package com.lab.asset.service;

import com.lab.asset.dto.RequestDTOs;
import com.lab.asset.dto.ResponseDTOs;
import com.lab.asset.entity.Admin;
import com.lab.asset.entity.IssueRecord;
import com.lab.asset.entity.Item;
import com.lab.asset.entity.User;
import com.lab.asset.exception.BusinessException;
import com.lab.asset.exception.ResourceNotFoundException;
import com.lab.asset.repository.AdminRepository;
import com.lab.asset.repository.IssueRecordRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for item issue/return workflow.
 * 
 * Business Rules:
 * 1. When item is issued → decrease item quantity
 * 2. When RETURNABLE item is returned → increase item quantity
 * 3. NON_RETURNABLE items CANNOT be returned (business rule enforced here)
 * 4. Pending returns only include RETURNABLE items with ISSUED status
 */
@Service
@Transactional
public class IssueRecordService {

    private static final Logger log = LoggerFactory.getLogger(IssueRecordService.class);

    private final IssueRecordRepository issueRecordRepository;
    private final ItemService itemService;
    private final UserService userService;
    private final AdminRepository adminRepository;

    public IssueRecordService(
        IssueRecordRepository issueRecordRepository,
        ItemService itemService,
        UserService userService,
        AdminRepository adminRepository
    ) {
        this.issueRecordRepository = issueRecordRepository;
        this.itemService = itemService;
        this.userService = userService;
        this.adminRepository = adminRepository;
    }

    /** Look up the admin's display name from their email */
    private String getAdminName() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return adminRepository.findByEmail(email)
            .map(Admin::getName)
            .orElse(email);
    }

    /**
     * Issue an item to a user.
     * 
     * Checks:
     * - Item has sufficient stock
     * - Decreases item quantity after issuance
     */
    public ResponseDTOs.IssueRecordResponse issueItem(RequestDTOs.IssueRequest request) {
        log.info("Issuing item ID: {} to user ID: {}, qty: {}, returnType: {}",
            request.getItemId(), request.getUserId(), request.getQuantity(), request.getReturnType());

        // Step 1: Fetch the Item and User from the database using their IDs
        Item item = itemService.findItemById(request.getItemId());
        User user = userService.findUserById(request.getUserId());

        // Step 2: Check if the lab actually has enough stock to issue
        // If the requested quantity is greater than available stock, throw an error
        if (item.getQuantity() < request.getQuantity()) {
            throw new BusinessException(
                "Insufficient stock. Available: " + item.getQuantity() +
                ", Requested: " + request.getQuantity()
            );
        }

        // Step 3: Create a new IssueRecord entity to log this transaction in the database
        IssueRecord record = new IssueRecord();
        record.setItem(item);
        record.setUser(user);
        record.setQuantity(request.getQuantity());
        record.setIssueDate(request.getIssueDate());
        record.setReturnType(request.getReturnType());
        record.setStatus(IssueRecord.IssueStatus.ISSUED); // Mark status as actively ISSUED

        // Step 4: If the item is marked as RETURNABLE, store the expected return date.
        // Consumables (NON_RETURNABLE) don't need a return date.
        if (request.getReturnType() == IssueRecord.ReturnType.RETURNABLE && request.getReturnDate() != null) {
            record.setReturnDate(request.getReturnDate());
        }

        // Step 5: Log exactly which Admin performed this issuance for security auditing
        record.setPerformedBy(getAdminName());

        // Step 6: CRITICAL BUSINESS LOGIC — Decrease the available stock of the item
        // Since the item is leaving the lab, we must subtract the issued quantity
        int previousQty = item.getQuantity();
        item.setQuantity(previousQty - request.getQuantity());
        log.info("Item '{}' quantity decreased: {} → {}", item.getName(), previousQty, item.getQuantity());

        // Step 7: Save the transaction record to the database and return it to the frontend
        IssueRecord saved = issueRecordRepository.save(record);
        return ResponseDTOs.IssueRecordResponse.fromEntity(saved);
    }

    /**
     * Mark a RETURNABLE item as returned.
     * 
     * Rules enforced:
     * - Cannot return NON_RETURNABLE items
     * - Cannot return already returned items
     * - Stock is restored on return
     */
    public ResponseDTOs.IssueRecordResponse returnItem(Long issueId) {
        log.info("Processing return for issue record ID: {}", issueId);

        // Step 1: Find the original issue transaction in the database
        IssueRecord record = issueRecordRepository.findById(issueId)
            .orElseThrow(() -> new ResourceNotFoundException("Issue record not found with ID: " + issueId));

        // Step 2: Enforce Business Rule — NON_RETURNABLE items (like chemicals) cannot be returned
        if (record.getReturnType() == IssueRecord.ReturnType.NON_RETURNABLE) {
            throw new BusinessException(
                "This item was issued as NON_RETURNABLE and cannot be marked as returned."
            );
        }

        // Step 3: Prevent duplicate returns (someone clicking the return button twice)
        if (record.setStatus() == IssueRecord.IssueStatus.RETURNED) {
            throw new BusinessException("This item has already been returned.");
        }

        // Step 4: Update the transaction status to RETURNED and stamp it with today's date
        record.setStatus(IssueRecord.IssueStatus.RETURNED);
        record.setReturnDate(LocalDate.now());

        // Step 5: Log exactly which Admin accepted the return for security auditing
        record.setPerformedBy(getAdminName());

        // Step 6: CRITICAL BUSINESS LOGIC — Restore the stock quantity
        // Since the item is back in the lab, we add the quantity back to the master inventory
        Item item = record.getItem();
        int previousQty = item.getQuantity();
        item.setQuantity(previousQty + record.getQuantity());
        log.info("Item '{}' quantity restored: {} → {}", item.getName(), previousQty, item.getQuantity());

        // Step 7: Save the updated transaction to the database
        return ResponseDTOs.IssueRecordResponse.fromEntity(issueRecordRepository.save(record));
    }

    /**
     * Get pending returns: RETURNABLE items with status ISSUED.
     * NON_RETURNABLE items are excluded by design.
     */
    @Transactional(readOnly = true)
    public List<ResponseDTOs.IssueRecordResponse> getPendingReturns() {
        return issueRecordRepository.findPendingReturns().stream()
            .map(ResponseDTOs.IssueRecordResponse::fromEntity)
            .collect(Collectors.toList());
    }

    /** Count of pending returns for dashboard */
    @Transactional(readOnly = true)
    public long getPendingReturnsCount() {
        return issueRecordRepository.countPendingReturns();
    }

    /** Total transaction count for dashboard */
    @Transactional(readOnly = true)
    public long getTotalTransactionCount() {
        return issueRecordRepository.count();
    }

    /** Most issued items for analytics */
    @Transactional(readOnly = true)
    public List<ResponseDTOs.AnalyticsItemResponse> getMostIssuedItems() {
        return issueRecordRepository.findMostIssuedItems(PageRequest.of(0, 10)).stream()
            .map(row -> new ResponseDTOs.AnalyticsItemResponse(
                (String) row[0],
                ((Number) row[1]).longValue()
            ))
            .collect(Collectors.toList());
    }

    /** Usage by user type for analytics pie chart */
    @Transactional(readOnly = true)
    public List<ResponseDTOs.UserTypeAnalyticsResponse> getUsageByUserType() {
        return issueRecordRepository.findUsageByUserType().stream()
            .map(row -> new ResponseDTOs.UserTypeAnalyticsResponse(
                row[0].toString(),
                ((Number) row[1]).longValue()
            ))
            .collect(Collectors.toList());
    }

    /** All issue records for CSV export */
    @Transactional(readOnly = true)
    public List<IssueRecord> getAllForExport() {
        return issueRecordRepository.findAllByOrderByIssueDateDesc();
    }

    /** Recent issue records for dashboard item history */
    @Transactional(readOnly = true)
    public List<ResponseDTOs.IssueRecordResponse> getRecentIssues() {
        return issueRecordRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 10))
            .getContent()
            .stream()
            .map(ResponseDTOs.IssueRecordResponse::fromEntity)
            .collect(Collectors.toList());
    }
}
