package com.lab.asset.controller;

import com.lab.asset.dto.ResponseDTOs;
import com.lab.asset.repository.ItemRepository;
import com.lab.asset.service.IssueRecordService;
import com.lab.asset.service.ItemService;
import com.lab.asset.service.StockEntryService;
import com.lab.asset.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Dashboard summary controller.
 * Returns aggregate data for the main dashboard cards and tables.
 */
@RestController
@RequestMapping("/api/dashboard")
@Tag(name = "Dashboard", description = "Summary statistics and reorder alerts")
public class DashboardController {

    private final ItemRepository itemRepository;
    private final UserService userService;
    private final IssueRecordService issueRecordService;
    private final ItemService itemService;

    public DashboardController(
        ItemRepository itemRepository,
        UserService userService,
        IssueRecordService issueRecordService,
        ItemService itemService
    ) {
        this.itemRepository = itemRepository;
        this.userService = userService;
        this.issueRecordService = issueRecordService;
        this.itemService = itemService;
    }

    @GetMapping("/summary")
    @Operation(summary = "Get dashboard summary cards data")
    public ResponseEntity<ResponseDTOs.DashboardSummaryResponse> getSummary() {
        long totalStock = itemRepository.sumTotalQuantity();
        long lowStock = itemRepository.countLowStockItems() + itemRepository.countOutOfStockItems();
        long users = userService.getUserCount();
        long pendingReturns = issueRecordService.getPendingReturnsCount();
        long transactions = issueRecordService.getTotalTransactionCount();

        return ResponseEntity.ok(new ResponseDTOs.DashboardSummaryResponse(
            totalStock, lowStock, users, pendingReturns, transactions
        ));
    }

    @GetMapping("/reorder")
    @Operation(summary = "Get items needing reorder (below threshold)")
    public ResponseEntity<List<ResponseDTOs.ItemResponse>> getReorderItems() {
        return ResponseEntity.ok(itemService.getLowStockItems());
    }

    @GetMapping("/pending-returns")
    @Operation(summary = "Get pending returns for dashboard table")
    public ResponseEntity<List<ResponseDTOs.IssueRecordResponse>> getPendingReturns() {
        return ResponseEntity.ok(issueRecordService.getPendingReturns());
    }

    @GetMapping("/recent-issues")
    @Operation(summary = "Get recent issue/return records for dashboard history")
    public ResponseEntity<List<ResponseDTOs.IssueRecordResponse>> getRecentIssues() {
        return ResponseEntity.ok(issueRecordService.getRecentIssues());
    }
}
