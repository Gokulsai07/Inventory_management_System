package com.lab.asset.controller;

import com.lab.asset.dto.RequestDTOs;
import com.lab.asset.dto.ResponseDTOs;
import com.lab.asset.entity.Item;
import com.lab.asset.service.ItemService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Inventory item management controller.
 * All endpoints require JWT authentication.
 */
@RestController
@RequestMapping("/api/items")
@Tag(name = "Inventory", description = "Item CRUD and search")
@SecurityRequirement(name = "bearerAuth")
public class ItemController {

    private final ItemService itemService;

    public ItemController(ItemService itemService) {
        this.itemService = itemService;
    }

    @PostMapping
    @Operation(summary = "Create new inventory item")
    public ResponseEntity<ResponseDTOs.ItemResponse> createItem(@Valid @RequestBody RequestDTOs.ItemRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(itemService.createItem(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update inventory item")
    public ResponseEntity<ResponseDTOs.ItemResponse> updateItem(
        @PathVariable Long id,
        @Valid @RequestBody RequestDTOs.ItemRequest request
    ) {
        return ResponseEntity.ok(itemService.updateItem(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete inventory item")
    public ResponseEntity<ResponseDTOs.MessageResponse> deleteItem(@PathVariable Long id) {
        itemService.deleteItem(id);
        return ResponseEntity.ok(new ResponseDTOs.MessageResponse("Item deleted successfully", true));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get item by ID")
    public ResponseEntity<ResponseDTOs.ItemResponse> getItem(@PathVariable Long id) {
        return ResponseEntity.ok(itemService.getItem(id));
    }

    @GetMapping
    @Operation(summary = "Get paginated and searchable item list")
    public ResponseEntity<Page<ResponseDTOs.ItemResponse>> getItems(
        @RequestParam(required = false) String search,
        @RequestParam(required = false) Item.Category category,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String sortDir
    ) {
        Sort sort = sortDir.equalsIgnoreCase("desc")
            ? Sort.by(sortBy).descending()
            : Sort.by(sortBy).ascending();

        PageRequest pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(itemService.getItems(search, category, pageable));
    }

    @GetMapping("/all")
    @Operation(summary = "Get all items (for dropdowns)")
    public ResponseEntity<List<ResponseDTOs.ItemResponse>> getAllItems() {
        return ResponseEntity.ok(itemService.getAllItems());
    }

    @GetMapping("/low-stock")
    @Operation(summary = "Get items at or below threshold")
    public ResponseEntity<List<ResponseDTOs.ItemResponse>> getLowStockItems() {
        return ResponseEntity.ok(itemService.getLowStockItems());
    }
}
