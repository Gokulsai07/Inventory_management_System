package com.lab.asset.repository;

import com.lab.asset.entity.Item;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for Item entity.
 * Provides CRUD + custom queries for inventory management.
 */
@Repository
public interface ItemRepository extends JpaRepository<Item, Long> {

    // Check duplicate item code
    boolean existsByCode(String code);

    // Find by code for lookup
    Optional<Item> findByCode(String code);

    // Search by name or code (case-insensitive), with category filter
    @Query("SELECT i FROM Item i WHERE " +
           "(:search IS NULL OR LOWER(i.name) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(i.code) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "AND (:category IS NULL OR i.category = :category)")
    Page<Item> searchItems(
        @Param("search") String search,
        @Param("category") Item.Category category,
        Pageable pageable
    );

    // Items where quantity is at or below threshold (reorder needed)
    @Query("SELECT i FROM Item i WHERE i.quantity <= i.threshold")
    List<Item> findLowStockItems();

    // Count of items below threshold
    @Query("SELECT COUNT(i) FROM Item i WHERE i.quantity <= i.threshold AND i.quantity > 0")
    long countLowStockItems();

    // Count of out-of-stock items
    @Query("SELECT COUNT(i) FROM Item i WHERE i.quantity = 0")
    long countOutOfStockItems();

    // Total units across all items
    @Query("SELECT COALESCE(SUM(i.quantity), 0) FROM Item i")
    long sumTotalQuantity();

    // Find the max item code for a given prefix (e.g., 'ELEC-%') for auto-generation
    @Query("SELECT i.code FROM Item i WHERE i.code LIKE :prefix ORDER BY i.code DESC LIMIT 1")
    Optional<String> findMaxCodeByPrefix(@Param("prefix") String prefix);
}
