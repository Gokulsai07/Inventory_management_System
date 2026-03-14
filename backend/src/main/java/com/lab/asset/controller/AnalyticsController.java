package com.lab.asset.controller;

import com.lab.asset.dto.ResponseDTOs;
import com.lab.asset.entity.IssueRecord;
import com.lab.asset.service.IssueRecordService;
import com.lab.asset.service.StockEntryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

/**
 * Analytics controller providing chart data and CSV export.
 * 
 * Endpoints:
 * - /most-issued → Bar chart data
 * - /user-type → Pie chart data
 * - /monthly-stock → Line chart data
 * - /export → CSV download of all issue records
 */
@RestController
@RequestMapping("/api/analytics")
@Tag(name = "Analytics", description = "Charts data and CSV export")
public class AnalyticsController {

    private static final Logger log = LoggerFactory.getLogger(AnalyticsController.class);

    private final IssueRecordService issueRecordService;
    private final StockEntryService stockEntryService;

    public AnalyticsController(IssueRecordService issueRecordService, StockEntryService stockEntryService) {
        this.issueRecordService = issueRecordService;
        this.stockEntryService = stockEntryService;
    }

    @GetMapping("/most-issued")
    @Operation(summary = "Top 10 most issued items (for bar chart)")
    public ResponseEntity<List<ResponseDTOs.AnalyticsItemResponse>> getMostIssuedItems() {
        return ResponseEntity.ok(issueRecordService.getMostIssuedItems());
    }

    @GetMapping("/user-type")
    @Operation(summary = "Issue counts by user type (for pie chart)")
    public ResponseEntity<List<ResponseDTOs.UserTypeAnalyticsResponse>> getUsageByUserType() {
        return ResponseEntity.ok(issueRecordService.getUsageByUserType());
    }

    @GetMapping("/monthly-stock")
    @Operation(summary = "Monthly stock received this year (for line chart)")
    public ResponseEntity<List<ResponseDTOs.MonthlyStockResponse>> getMonthlyStock() {
        return ResponseEntity.ok(stockEntryService.getMonthlyStockData());
    }

    /**
     * CSV Export of all issue records.
     * Sets response headers for file download.
     */
    @GetMapping("/export")
    @Operation(summary = "Export all issue records as CSV")
    public void exportCsv(HttpServletResponse response) throws IOException {
        log.info("Generating CSV export of issue records");

        // Set headers to trigger file download in browser
        response.setContentType("text/csv");
        response.setHeader("Content-Disposition", "attachment; filename=\"issue_records.csv\"");

        List<IssueRecord> records = issueRecordService.getAllForExport();

        // Build CSV using Apache Commons CSV
        try (PrintWriter writer = response.getWriter();
             CSVPrinter csvPrinter = new CSVPrinter(writer, CSVFormat.DEFAULT.withHeader(
                 "ID", "Issue Date", "Item Name", "Item Code",
                 "User Name", "User ID", "User Type",
                 "Quantity", "Return Type", "Status", "Return Date"
             ))) {

            for (IssueRecord record : records) {
                csvPrinter.printRecord(
                    record.getId(),
                    record.getIssueDate(),
                    record.getItem().getName(),
                    record.getItem().getCode(),
                    record.getUser().getName(),
                    record.getUser().getIdNumber(),
                    record.getUser().getType(),
                    record.getQuantity(),
                    record.getReturnType(),
                    record.getStatus(),
                    record.getReturnDate() != null ? record.getReturnDate() : "N/A"
                );
            }
            csvPrinter.flush();
            log.info("CSV export completed: {} records", records.size());
        }
    }
}
