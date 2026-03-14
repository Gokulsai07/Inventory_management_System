package com.lab.asset.controller;

import com.lab.asset.dto.RequestDTOs;
import com.lab.asset.dto.ResponseDTOs;
import com.lab.asset.service.IssueRecordService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Issue/Return workflow controller.
 * Manages item issuance to lab users and return processing.
 */
@RestController
@RequestMapping("/api/issues")
@Tag(name = "Issue & Return", description = "Item issue and return management")
public class IssueRecordController {

    private final IssueRecordService issueRecordService;

    public IssueRecordController(IssueRecordService issueRecordService) {
        this.issueRecordService = issueRecordService;
    }

    @PostMapping
    @Operation(summary = "Issue item to a user")
    public ResponseEntity<ResponseDTOs.IssueRecordResponse> issueItem(
        @Valid @RequestBody RequestDTOs.IssueRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(issueRecordService.issueItem(request));
    }

    @PutMapping("/{id}/return")
    @Operation(summary = "Mark RETURNABLE item as returned")
    public ResponseEntity<ResponseDTOs.IssueRecordResponse> returnItem(@PathVariable Long id) {
        return ResponseEntity.ok(issueRecordService.returnItem(id));
    }

    @GetMapping("/pending-returns")
    @Operation(summary = "Get all pending returns (RETURNABLE + ISSUED status only)")
    public ResponseEntity<List<ResponseDTOs.IssueRecordResponse>> getPendingReturns() {
        return ResponseEntity.ok(issueRecordService.getPendingReturns());
    }
}
