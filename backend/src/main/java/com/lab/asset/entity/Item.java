package com.lab.asset.entity;

import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

/**
 * Represents a lab inventory item.
 * Tracks quantity, threshold for low-stock alerts, and category.
 */
@Entity
@Table(name = "items")
@EntityListeners(AuditingEntityListener.class)
public class Item {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Display name of the item (e.g., "Oscilloscope") */
    @Column(nullable = false)
    private String name;

    /** Unique item code for quick lookup (e.g., "ELEC-001") */
    @Column(unique = true, nullable = false)
    private String code;

    /** Item category - determines where it belongs in the lab */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Category category;

    /** Current quantity in stock */
    @Column(nullable = false)
    private Integer quantity = 0;

    /** Minimum quantity before triggering LOW_STOCK alert */
    @Column(nullable = false)
    private Integer threshold = 5;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    /**
     * Enum defining the categories of lab items.
     */
    public enum Category {
        ELECTRONICS,
        MECHANICAL,
        CHEMICAL,
        COMPUTING,
        SAFETY,
        TOOLS,
        CONSUMABLES,
        OTHER
    }

    // ===== Constructors =====

    /** Default constructor required by JPA */
    public Item() {}

    /** Full constructor for creating items */
    public Item(String name, String code, Category category, Integer quantity, Integer threshold) {
        this.name = name;
        this.code = code;
        this.category = category;
        this.quantity = quantity;
        this.threshold = threshold;
    }

    // ===== Getters and Setters =====

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public Integer getThreshold() { return threshold; }
    public void setThreshold(Integer threshold) { this.threshold = threshold; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    /**
     * Derives the stock status based on quantity vs threshold.
     * Used in responses to indicate alert level.
     */
    @Transient
    public StockStatus getStockStatus() {
        if (quantity == 0) return StockStatus.OUT_OF_STOCK;
        if (quantity <= threshold) return StockStatus.LOW_STOCK;
        return StockStatus.IN_STOCK;
    }

    public enum StockStatus {
        IN_STOCK, LOW_STOCK, OUT_OF_STOCK
    }
}
