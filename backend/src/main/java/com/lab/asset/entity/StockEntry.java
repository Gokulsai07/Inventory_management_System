package com.lab.asset.entity;

import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Records a stock replenishment event.
 * When saved, the associated item's quantity is increased.
 * Supports optional bill number and bill document (image/PDF).
 */
@Entity
@Table(name = "stock_entries")
@EntityListeners(AuditingEntityListener.class)
public class StockEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String supplierName;

    @Column(nullable = false)
    private String companyName;

    /**
     * Bill number is OPTIONAL as per business requirement.
     * Some informal purchases may not have a formal bill.
     */
    private String billNumber;

    /**
     * File path to the stored bill document (image or PDF).
     * Stored as relative path from upload directory.
     */
    private String billFilePath;

    @Column(nullable = false)
    private LocalDate suppliedDate;

    @Column(nullable = false)
    private Integer quantitySupplied;

    private String remarks;

    /** The item that was restocked */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    /** Which admin entered this stock (email) */
    private String performedBy;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    // ===== Constructors =====

    public StockEntry() {}

    // ===== Getters and Setters =====

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSupplierName() { return supplierName; }
    public void setSupplierName(String supplierName) { this.supplierName = supplierName; }

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public String getBillNumber() { return billNumber; }
    public void setBillNumber(String billNumber) { this.billNumber = billNumber; }

    public String getBillFilePath() { return billFilePath; }
    public void setBillFilePath(String billFilePath) { this.billFilePath = billFilePath; }

    public LocalDate getSuppliedDate() { return suppliedDate; }
    public void setSuppliedDate(LocalDate suppliedDate) { this.suppliedDate = suppliedDate; }

    public Integer getQuantitySupplied() { return quantitySupplied; }
    public void setQuantitySupplied(Integer quantitySupplied) { this.quantitySupplied = quantitySupplied; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }

    public Item getItem() { return item; }
    public void setItem(Item item) { this.item = item; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public String getPerformedBy() { return performedBy; }
    public void setPerformedBy(String performedBy) { this.performedBy = performedBy; }
}
