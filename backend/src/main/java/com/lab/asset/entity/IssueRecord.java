package com.lab.asset.entity;

import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Records an item issuance to a lab user.
 * 
 * Key business rules:
 * - RETURNABLE items appear in pending returns and can be marked returned
 * - NON_RETURNABLE items are consumed and cannot be returned
 * - When issued: item quantity decreases
 * - When returned (RETURNABLE only): item quantity increases
 */
@Entity
@Table(name = "issue_records")
@EntityListeners(AuditingEntityListener.class)
public class IssueRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate issueDate;

    @Column(nullable = false)
    private Integer quantity;

    /**
     * Current status of the issued item.
     * NON_RETURNABLE items always stay ISSUED (no return).
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private IssueStatus status = IssueStatus.ISSUED;

    /**
     * Determines if the item must be returned.
     * RETURNABLE → tracked in pending returns
     * NON_RETURNABLE → consumed, no return expected
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReturnType returnType;

    /** The item being issued */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    /** The user receiving the item */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** When the item was actually returned (null until returned) */
    private LocalDate returnDate;

    /** Which admin performed the action (email) */
    private String performedBy;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    public enum IssueStatus {
        ISSUED,
        RETURNED
    }

    public enum ReturnType {
        RETURNABLE,
        NON_RETURNABLE
    }

    // ===== Constructors =====

    public IssueRecord() {}

    // ===== Getters and Setters =====

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LocalDate getIssueDate() { return issueDate; }
    public void setIssueDate(LocalDate issueDate) { this.issueDate = issueDate; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public IssueStatus getStatus() { return status; }
    public void setStatus(IssueStatus status) { this.status = status; }

    public ReturnType getReturnType() { return returnType; }
    public void setReturnType(ReturnType returnType) { this.returnType = returnType; }

    public Item getItem() { return item; }
    public void setItem(Item item) { this.item = item; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public LocalDate getReturnDate() { return returnDate; }
    public void setReturnDate(LocalDate returnDate) { this.returnDate = returnDate; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public String getPerformedBy() { return performedBy; }
    public void setPerformedBy(String performedBy) { this.performedBy = performedBy; }
}
