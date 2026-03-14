package com.lab.asset.entity;

import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

/**
 * Stores approval requests for admin add/delete actions.
 * Only main admin (admin@lab.com) can approve/reject these.
 */
@Entity
@Table(name = "approval_requests")
@EntityListeners(AuditingEntityListener.class)
public class ApprovalRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** ADD_ADMIN or DELETE_ADMIN */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RequestType requestType;

    /** Email of the admin who made the request */
    @Column(nullable = false)
    private String requestedBy;

    /** PENDING, APPROVED, REJECTED */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RequestStatus status = RequestStatus.PENDING;

    // --- For ADD_ADMIN requests ---
    private String newAdminName;
    private String newAdminEmail;
    private String newAdminIdNumber;
    private String newAdminPassword; // hashed
    private String newAdminRole;

    // --- For DELETE_ADMIN requests ---
    private Long targetAdminId;
    private String targetAdminName;
    private String targetAdminEmail;

    /** Who approved/rejected (null while PENDING) */
    private String reviewedBy;
    private LocalDateTime reviewedAt;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    public enum RequestType { ADD_ADMIN, DELETE_ADMIN }
    public enum RequestStatus { PENDING, APPROVED, REJECTED }

    // ===== Constructors =====
    public ApprovalRequest() {}

    // ===== Getters and Setters =====
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public RequestType getRequestType() { return requestType; }
    public void setRequestType(RequestType requestType) { this.requestType = requestType; }

    public String getRequestedBy() { return requestedBy; }
    public void setRequestedBy(String requestedBy) { this.requestedBy = requestedBy; }

    public RequestStatus getStatus() { return status; }
    public void setStatus(RequestStatus status) { this.status = status; }

    public String getNewAdminName() { return newAdminName; }
    public void setNewAdminName(String newAdminName) { this.newAdminName = newAdminName; }

    public String getNewAdminEmail() { return newAdminEmail; }
    public void setNewAdminEmail(String newAdminEmail) { this.newAdminEmail = newAdminEmail; }

    public String getNewAdminIdNumber() { return newAdminIdNumber; }
    public void setNewAdminIdNumber(String newAdminIdNumber) { this.newAdminIdNumber = newAdminIdNumber; }

    public String getNewAdminPassword() { return newAdminPassword; }
    public void setNewAdminPassword(String newAdminPassword) { this.newAdminPassword = newAdminPassword; }

    public String getNewAdminRole() { return newAdminRole; }
    public void setNewAdminRole(String newAdminRole) { this.newAdminRole = newAdminRole; }

    public Long getTargetAdminId() { return targetAdminId; }
    public void setTargetAdminId(Long targetAdminId) { this.targetAdminId = targetAdminId; }

    public String getTargetAdminName() { return targetAdminName; }
    public void setTargetAdminName(String targetAdminName) { this.targetAdminName = targetAdminName; }

    public String getTargetAdminEmail() { return targetAdminEmail; }
    public void setTargetAdminEmail(String targetAdminEmail) { this.targetAdminEmail = targetAdminEmail; }

    public String getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(String reviewedBy) { this.reviewedBy = reviewedBy; }

    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
