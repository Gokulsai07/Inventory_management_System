package com.lab.asset.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.lab.asset.dto.RequestDTOs;
import com.lab.asset.dto.ResponseDTOs;
import com.lab.asset.service.StockEntryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

/**
 * Stock entry controller with file upload support for bill documents.
 * Accepts multipart form data to handle both JSON data and file uploads.
 */
@RestController
@RequestMapping("/api/stock")
@Tag(name = "Stock Entry", description = "Stock replenishment management")
public class StockEntryController {

    private static final Logger log = LoggerFactory.getLogger(StockEntryController.class);

    private final StockEntryService stockEntryService;
    private final String uploadDir;

    public StockEntryController(
        StockEntryService stockEntryService,
        @Value("${app.upload.dir}") String uploadDir
    ) {
        this.stockEntryService = stockEntryService;
        this.uploadDir = uploadDir;
    }

    /**
     * Create stock entry with optional bill file upload.
     * Uses multipart/form-data to support both JSON data and file upload.
     */
    @PostMapping(consumes = {"multipart/form-data", "application/json"})
    @Operation(summary = "Create stock entry (with optional bill file)")
    public ResponseEntity<ResponseDTOs.StockEntryResponse> createEntry(
        @RequestPart("data") String requestJson,
        @RequestPart(value = "billFile", required = false) MultipartFile billFile
    ) throws IOException {

        // Deserialize JSON part manually (needed for multipart form)
        ObjectMapper mapper = new ObjectMapper();
        mapper.registerModule(new JavaTimeModule());
        RequestDTOs.StockEntryRequest request = mapper.readValue(requestJson, RequestDTOs.StockEntryRequest.class);

        // Handle optional bill file upload
        String billFilePath = null;
        if (billFile != null && !billFile.isEmpty()) {
            billFilePath = saveFile(billFile);
            log.info("Bill file saved: {}", billFilePath);
        }

        return ResponseEntity.status(HttpStatus.CREATED)
            .body(stockEntryService.createStockEntry(request, billFilePath));
    }

    @GetMapping
    @Operation(summary = "Get paginated stock entries")
    public ResponseEntity<Page<ResponseDTOs.StockEntryResponse>> getEntries(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(stockEntryService.getAllEntries(pageable));
    }

    @GetMapping("/recent")
    @Operation(summary = "Get last 10 stock entries for sidebar")
    public ResponseEntity<List<ResponseDTOs.StockEntryResponse>> getRecentEntries() {
        return ResponseEntity.ok(stockEntryService.getRecentEntries());
    }

    /** Save uploaded file to the upload directory with a unique name */
    private String saveFile(MultipartFile file) throws IOException {
        // Ensure upload directory exists
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        // Generate unique filename to prevent collisions
        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename != null && originalFilename.contains(".")
            ? originalFilename.substring(originalFilename.lastIndexOf("."))
            : "";
        String uniqueFilename = UUID.randomUUID() + extension;

        Path targetPath = uploadPath.resolve(uniqueFilename);
        Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

        return uniqueFilename; // Return relative path
    }
}
