package com.lab.asset.service;

import com.lab.asset.dto.RequestDTOs;
import com.lab.asset.dto.ResponseDTOs;
import com.lab.asset.entity.Item;
import com.lab.asset.exception.DuplicateResourceException;
import com.lab.asset.exception.ResourceNotFoundException;
import com.lab.asset.repository.ItemRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Service for inventory item management.
 * Handles CRUD operations and search/filter functionality.
 */
@Service
@Transactional
public class ItemService {

    private static final Logger log = LoggerFactory.getLogger(ItemService.class);

    private final ItemRepository itemRepository;

    /** Category → code prefix mapping */
    private static final Map<Item.Category, String> CATEGORY_PREFIX_MAP = Map.of(
        Item.Category.ELECTRONICS, "ELEC",
        Item.Category.MECHANICAL, "MECH",
        Item.Category.CHEMICAL, "CHEM",
        Item.Category.COMPUTING, "COMP",
        Item.Category.SAFETY, "SAFE",
        Item.Category.TOOLS, "TOOL",
        Item.Category.CONSUMABLES, "CONS",
        Item.Category.OTHER, "OTHR"
    );

    public ItemService(ItemRepository itemRepository) {
        this.itemRepository = itemRepository;
    }

    /** Create a new inventory item with auto-generated code */
    public ResponseDTOs.ItemResponse createItem(RequestDTOs.ItemRequest request) {
        // Step 1: Automatically generate a unique item code based on its category
        // Example: If category is ELECTRONICS, it generates ELEC-001
        String generatedCode = generateItemCode(request.getCategory());
        log.info("Creating new item '{}' with auto-generated code: {}", request.getName(), generatedCode);

        // Step 2: Create a new Item entity object using the data from the frontend request
        Item item = new Item(
            request.getName(),
            generatedCode,    // Use the auto-generated code here
            request.getCategory(),
            request.getQuantity(),
            request.getThreshold()
        );

        // Step 3: Save the new item into the MySQL database using the JPA repository
        Item saved = itemRepository.save(item);
        log.info("Item created with ID: {}", saved.getId());
        
        // Step 4: Convert the saved database Entity back into a Response DTO to send to the frontend
        return ResponseDTOs.ItemResponse.fromEntity(saved);
    }

    /**
     * Generate a sequential item code based on category.
     * Format: PREFIX-NNN (e.g., ELEC-001, COMP-012)
     */
    private String generateItemCode(Item.Category category) {
        String prefix = CATEGORY_PREFIX_MAP.getOrDefault(category, "ITEM");
        String pattern = prefix + "-%";

        Optional<String> maxCode = itemRepository.findMaxCodeByPrefix(pattern);

        int nextNumber = 1;
        if (maxCode.isPresent()) {
            String lastCode = maxCode.get();
            try {
                String numPart = lastCode.substring(lastCode.lastIndexOf('-') + 1);
                nextNumber = Integer.parseInt(numPart) + 1;
            } catch (NumberFormatException e) {
                log.warn("Could not parse number from code '{}', starting at 1", lastCode);
            }
        }

        return String.format("%s-%03d", prefix, nextNumber);
    }

    /** Update an existing item (code is auto-generated and cannot be changed) */
    public ResponseDTOs.ItemResponse updateItem(Long id, RequestDTOs.ItemRequest request) {
        log.info("Updating item ID: {}", id);

        Item item = findItemById(id);

        // Code is auto-generated and immutable — only update other fields
        item.setName(request.getName());
        item.setCategory(request.getCategory());
        item.setQuantity(request.getQuantity());
        item.setThreshold(request.getThreshold());

        return ResponseDTOs.ItemResponse.fromEntity(itemRepository.save(item));
    }

    /** Delete an item by ID */
    public void deleteItem(Long id) {
        log.info("Deleting item ID: {}", id);
        Item item = findItemById(id);
        itemRepository.delete(item);
    }

    /** Get paginated and filtered list of items */
    @Transactional(readOnly = true)
    public Page<ResponseDTOs.ItemResponse> getItems(String search, Item.Category category, Pageable pageable) {
        return itemRepository.searchItems(search, category, pageable)
            .map(ResponseDTOs.ItemResponse::fromEntity);
    }

    /** Get a single item by ID */
    @Transactional(readOnly = true)
    public ResponseDTOs.ItemResponse getItem(Long id) {
        return ResponseDTOs.ItemResponse.fromEntity(findItemById(id));
    }

    /** Get all items (for dropdowns) */
    @Transactional(readOnly = true)
    public List<ResponseDTOs.ItemResponse> getAllItems() {
        return itemRepository.findAll().stream()
            .map(ResponseDTOs.ItemResponse::fromEntity)
            .collect(Collectors.toList());
    }

    /** Get items at or below threshold (for reorder recommendations) */
    @Transactional(readOnly = true)
    public List<ResponseDTOs.ItemResponse> getLowStockItems() {
        return itemRepository.findLowStockItems().stream()
            .map(ResponseDTOs.ItemResponse::fromEntity)
            .collect(Collectors.toList());
    }

    /** Internal helper to find item or throw 404 */
    public Item findItemById(Long id) {
        return itemRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Item not found with ID: " + id));
    }
}
