package com.lab.asset.service;

import com.lab.asset.dto.RequestDTOs;
import com.lab.asset.dto.ResponseDTOs;
import com.lab.asset.entity.Item;
import com.lab.asset.entity.StockEntry;
import com.lab.asset.repository.StockEntryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for stock replenishment management.
 * 
 * Key business logic:
 * When a stock entry is saved → item quantity is INCREASED by the supplied amount.
 */
@Service
@Transactional
public class StockEntryService {

    private static final Logger log = LoggerFactory.getLogger(StockEntryService.class);

    private final StockEntryRepository stockEntryRepository;
    private final ItemService itemService;

    public StockEntryService(StockEntryRepository stockEntryRepository, ItemService itemService) {
        this.stockEntryRepository = stockEntryRepository;
        this.itemService = itemService;
    }

    /**
     * Create a stock entry and update item quantity.
     * 
     * Bill number is optional - some informal purchases don't have formal bills.
     * Bill file path is set separately after file upload.
     */
    public ResponseDTOs.StockEntryResponse createStockEntry(
        RequestDTOs.StockEntryRequest request,
        String billFilePath // null if no file was uploaded
    ) {
        log.info("Creating stock entry for item ID: {}, quantity: {}", request.getItemId(), request.getQuantitySupplied());

        // Load the item to update
        Item item = itemService.findItemById(request.getItemId());

        // Build stock entry
        StockEntry entry = new StockEntry();
        entry.setSupplierName(request.getSupplierName());
        entry.setCompanyName(request.getCompanyName());
        entry.setBillNumber(request.getBillNumber()); // Can be null/empty - that's OK
        entry.setBillFilePath(billFilePath);
        entry.setSuppliedDate(request.getSuppliedDate());
        entry.setQuantitySupplied(request.getQuantitySupplied());
        entry.setRemarks(request.getRemarks());
        entry.setItem(item);

        // Track which admin performed this action
        String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        entry.setPerformedBy(adminEmail);

        // BUSINESS LOGIC: Increase item quantity when stock is added
        int previousQuantity = item.getQuantity();
        item.setQuantity(previousQuantity + request.getQuantitySupplied());
        log.info("Item '{}' quantity updated: {} → {}", item.getName(), previousQuantity, item.getQuantity());

        StockEntry saved = stockEntryRepository.save(entry);
        return ResponseDTOs.StockEntryResponse.fromEntity(saved);
    }

    /** Get recent stock entries for the sidebar (last 10) */
    @Transactional(readOnly = true)
    public List<ResponseDTOs.StockEntryResponse> getRecentEntries() {
        return stockEntryRepository
            .findAllByOrderByCreatedAtDesc(PageRequest.of(0, 10))
            .getContent()
            .stream()
            .map(ResponseDTOs.StockEntryResponse::fromEntity)
            .collect(Collectors.toList());
    }

    /** Get paginated stock entries */
    @Transactional(readOnly = true)
    public Page<ResponseDTOs.StockEntryResponse> getAllEntries(PageRequest pageRequest) {
        return stockEntryRepository.findAllByOrderByCreatedAtDesc(pageRequest)
            .map(ResponseDTOs.StockEntryResponse::fromEntity);
    }

    /** Get monthly stock data for analytics line chart */
    @Transactional(readOnly = true)
    public List<ResponseDTOs.MonthlyStockResponse> getMonthlyStockData() {
        return stockEntryRepository.findMonthlyStockData().stream()
            .map(row -> new ResponseDTOs.MonthlyStockResponse(
                ((Number) row[0]).intValue(),   // month
                ((Number) row[1]).intValue(),   // year
                ((Number) row[2]).longValue()   // total quantity
            ))
            .collect(Collectors.toList());
    }

    /** Get all entries for CSV export */
    @Transactional(readOnly = true)
    public List<StockEntry> getAllForExport() {
        return stockEntryRepository.findAllByOrderBySuppliedDateDesc();
    }
}
