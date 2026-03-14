package com.lab.asset.controller;

import com.lab.asset.dto.RequestDTOs;
import com.lab.asset.dto.ResponseDTOs;
import com.lab.asset.entity.Admin;
import com.lab.asset.entity.ApprovalRequest;
import com.lab.asset.exception.BusinessException;
import com.lab.asset.exception.ResourceNotFoundException;
import com.lab.asset.repository.AdminRepository;
import com.lab.asset.repository.ApprovalRequestRepository;
import com.lab.asset.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Handles approval workflow for admin add/delete requests.
 * Main admin (admin@lab.com) can approve or reject pending requests.
 */
@RestController
@RequestMapping("/api/approvals")
@Tag(name = "Approval Requests")
public class ApprovalController {

    private static final Logger log = LoggerFactory.getLogger(ApprovalController.class);
    private static final String MAIN_ADMIN_EMAIL = "admin@lab.com";

    private final ApprovalRequestRepository approvalRepository;
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    public ApprovalController(
        ApprovalRequestRepository approvalRepository,
        AdminRepository adminRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.approvalRepository = approvalRepository;
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/pending")
    @Operation(summary = "Get all pending approval requests (main admin only)")
    public ResponseEntity<List<ResponseDTOs.ApprovalResponse>> getPendingRequests() {
        ensureMainAdmin();
        List<ResponseDTOs.ApprovalResponse> pending = approvalRepository
            .findByStatusOrderByCreatedAtDesc(ApprovalRequest.RequestStatus.PENDING)
            .stream()
            .map(ResponseDTOs.ApprovalResponse::fromEntity)
            .collect(Collectors.toList());
        return ResponseEntity.ok(pending);
    }

    @GetMapping("/all")
    @Operation(summary = "Get all approval requests (main admin only)")
    public ResponseEntity<List<ResponseDTOs.ApprovalResponse>> getAllRequests() {
        ensureMainAdmin();
        List<ResponseDTOs.ApprovalResponse> all = approvalRepository
            .findAllByOrderByCreatedAtDesc()
            .stream()
            .map(ResponseDTOs.ApprovalResponse::fromEntity)
            .collect(Collectors.toList());
        return ResponseEntity.ok(all);
    }

    @PutMapping("/{id}/approve")
    @Operation(summary = "Approve a pending request (main admin only)")
    public ResponseEntity<ResponseDTOs.MessageResponse> approveRequest(@PathVariable Long id) {
        ensureMainAdmin();
        ApprovalRequest request = approvalRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Approval request not found"));

        if (request.getStatus() != ApprovalRequest.RequestStatus.PENDING) {
            throw new BusinessException("This request has already been " + request.getStatus().name().toLowerCase());
        }

        String currentEmail = SecurityContextHolder.getContext().getAuthentication().getName();

        // Execute the actual action
        if (request.getRequestType() == ApprovalRequest.RequestType.ADD_ADMIN) {
            // Create the admin account
            Admin newAdmin = new Admin(
                request.getNewAdminName(),
                request.getNewAdminEmail(),
                request.getNewAdminIdNumber(),
                request.getNewAdminPassword() // Already hashed when request was created
            );
            newAdmin.setRole(request.getNewAdminRole());
            adminRepository.save(newAdmin);
            log.info("Approved ADD_ADMIN request: {} created by approval from {}", request.getNewAdminEmail(), currentEmail);
        } else if (request.getRequestType() == ApprovalRequest.RequestType.DELETE_ADMIN) {
            // Delete the target admin
            Admin targetAdmin = adminRepository.findById(request.getTargetAdminId())
                .orElseThrow(() -> new BusinessException("Target admin no longer exists"));
            adminRepository.delete(targetAdmin);
            log.info("Approved DELETE_ADMIN request: {} deleted by approval from {}", request.getTargetAdminEmail(), currentEmail);
        }

        // Mark as approved
        request.setStatus(ApprovalRequest.RequestStatus.APPROVED);
        request.setReviewedBy(currentEmail);
        request.setReviewedAt(LocalDateTime.now());
        approvalRepository.save(request);

        return ResponseEntity.ok(new ResponseDTOs.MessageResponse("Request approved successfully", true));
    }

    @PutMapping("/{id}/reject")
    @Operation(summary = "Reject a pending request (main admin only)")
    public ResponseEntity<ResponseDTOs.MessageResponse> rejectRequest(@PathVariable Long id) {
        ensureMainAdmin();
        ApprovalRequest request = approvalRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Approval request not found"));

        if (request.getStatus() != ApprovalRequest.RequestStatus.PENDING) {
            throw new BusinessException("This request has already been " + request.getStatus().name().toLowerCase());
        }

        String currentEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        request.setStatus(ApprovalRequest.RequestStatus.REJECTED);
        request.setReviewedBy(currentEmail);
        request.setReviewedAt(LocalDateTime.now());
        approvalRepository.save(request);

        log.info("Rejected request ID: {} by {}", id, currentEmail);
        return ResponseEntity.ok(new ResponseDTOs.MessageResponse("Request rejected", true));
    }

    /** Ensure the current user is the main admin */
    private void ensureMainAdmin() {
        String currentEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        if (!MAIN_ADMIN_EMAIL.equalsIgnoreCase(currentEmail)) {
            throw new BusinessException("Only the main admin can manage approval requests.");
        }
    }
}
