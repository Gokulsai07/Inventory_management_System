package com.lab.asset.dto;

import com.lab.asset.entity.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Response DTOs - used for outgoing API responses.
 * All fields are mapped manually from entities (no Lombok).
 * 
 * Benefits of DTOs:
 * - Control exactly what data is exposed
 * - Avoid circular references from JPA relationships
 * - Decouple API contract from database schema
 */
public class ResponseDTOs {

    // ===========================
    // AUTH RESPONSE
    // ===========================

    /** JWT token response after successful login */
    public static class AuthResponse {
        private String token;
        private String type = "Bearer";
        private String email;
        private String name;
        private String role;

        public AuthResponse(String token, String email, String name, String role) {
            this.token = token;
            this.email = email;
            this.name = name;
            this.role = role;
        }

        public String getToken() { return token; }
        public String getType() { return type; }
        public String getEmail() { return email; }
        public String getName() { return name; }
        public String getRole() { return role; }
    }

    // ===========================
    // ITEM RESPONSE
    // ===========================

    public static class ItemResponse {
        private Long id;
        private String name;
        private String code;
        private Item.Category category;
        private Integer quantity;
        private Integer threshold;
        private Item.StockStatus stockStatus; // Computed from quantity vs threshold
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        /** Static factory method to map from entity */
        public static ItemResponse fromEntity(Item item) {
            ItemResponse dto = new ItemResponse();
            dto.id = item.getId();
            dto.name = item.getName();
            dto.code = item.getCode();
            dto.category = item.getCategory();
            dto.quantity = item.getQuantity();
            dto.threshold = item.getThreshold();
            dto.stockStatus = item.getStockStatus();
            dto.createdAt = item.getCreatedAt();
            dto.updatedAt = item.getUpdatedAt();
            return dto;
        }

        public Long getId() { return id; }
        public String getName() { return name; }
        public String getCode() { return code; }
        public Item.Category getCategory() { return category; }
        public Integer getQuantity() { return quantity; }
        public Integer getThreshold() { return threshold; }
        public Item.StockStatus getStockStatus() { return stockStatus; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public LocalDateTime getUpdatedAt() { return updatedAt; }
    }

    // ===========================
    // USER RESPONSE
    // ===========================

    public static class UserResponse {
        private Long id;
        private String name;
        private String idNumber;
        private User.UserType type;
        private String branch;
        private String mobile;
        private User.Gender gender;
        private LocalDateTime createdAt;

        public static UserResponse fromEntity(User user) {
            UserResponse dto = new UserResponse();
            dto.id = user.getId();
            dto.name = user.getName();
            dto.idNumber = user.getIdNumber();
            dto.type = user.getType();
            dto.branch = user.getBranch();
            dto.mobile = user.getMobile();
            dto.gender = user.getGender();
            dto.createdAt = user.getCreatedAt();
            return dto;
        }

        public Long getId() { return id; }
        public String getName() { return name; }
        public String getIdNumber() { return idNumber; }
        public User.UserType getType() { return type; }
        public String getBranch() { return branch; }
        public String getMobile() { return mobile; }
        public User.Gender getGender() { return gender; }
        public LocalDateTime getCreatedAt() { return createdAt; }
    }

    // ===========================
    // STOCK ENTRY RESPONSE
    // ===========================

    public static class StockEntryResponse {
        private Long id;
        private String supplierName;
        private String companyName;
        private String billNumber;
        private String billFilePath;
        private LocalDate suppliedDate;
        private Integer quantitySupplied;
        private String remarks;
        private Long itemId;
        private String itemName;
        private String itemCode;
        private String performedBy;
        private LocalDateTime createdAt;

        public static StockEntryResponse fromEntity(StockEntry entry) {
            StockEntryResponse dto = new StockEntryResponse();
            dto.id = entry.getId();
            dto.supplierName = entry.getSupplierName();
            dto.companyName = entry.getCompanyName();
            dto.billNumber = entry.getBillNumber();
            dto.billFilePath = entry.getBillFilePath();
            dto.suppliedDate = entry.getSuppliedDate();
            dto.quantitySupplied = entry.getQuantitySupplied();
            dto.remarks = entry.getRemarks();
            dto.itemId = entry.getItem().getId();
            dto.itemName = entry.getItem().getName();
            dto.itemCode = entry.getItem().getCode();
            dto.performedBy = entry.getPerformedBy();
            dto.createdAt = entry.getCreatedAt();
            return dto;
        }

        public Long getId() { return id; }
        public String getSupplierName() { return supplierName; }
        public String getCompanyName() { return companyName; }
        public String getBillNumber() { return billNumber; }
        public String getBillFilePath() { return billFilePath; }
        public LocalDate getSuppliedDate() { return suppliedDate; }
        public Integer getQuantitySupplied() { return quantitySupplied; }
        public String getRemarks() { return remarks; }
        public Long getItemId() { return itemId; }
        public String getItemName() { return itemName; }
        public String getItemCode() { return itemCode; }
        public String getPerformedBy() { return performedBy; }
        public LocalDateTime getCreatedAt() { return createdAt; }
    }

    // ===========================
    // ISSUE RECORD RESPONSE
    // ===========================

    public static class IssueRecordResponse {
        private Long id;
        private LocalDate issueDate;
        private Integer quantity;
        private IssueRecord.IssueStatus status;
        private IssueRecord.ReturnType returnType;
        private LocalDate returnDate;
        private Long itemId;
        private String itemName;
        private String itemCode;
        private Long userId;
        private String userName;
        private String userIdNumber;
        private User.UserType userType;
        private String performedBy;
        private LocalDateTime createdAt;

        public static IssueRecordResponse fromEntity(IssueRecord record) {
            IssueRecordResponse dto = new IssueRecordResponse();
            dto.id = record.getId();
            dto.issueDate = record.getIssueDate();
            dto.quantity = record.getQuantity();
            dto.status = record.getStatus();
            dto.returnType = record.getReturnType();
            dto.returnDate = record.getReturnDate();
            dto.itemId = record.getItem().getId();
            dto.itemName = record.getItem().getName();
            dto.itemCode = record.getItem().getCode();
            dto.userId = record.getUser().getId();
            dto.userName = record.getUser().getName();
            dto.userIdNumber = record.getUser().getIdNumber();
            dto.userType = record.getUser().getType();
            dto.performedBy = record.getPerformedBy();
            dto.createdAt = record.getCreatedAt();
            return dto;
        }

        public Long getId() { return id; }
        public LocalDate getIssueDate() { return issueDate; }
        public Integer getQuantity() { return quantity; }
        public IssueRecord.IssueStatus getStatus() { return status; }
        public IssueRecord.ReturnType getReturnType() { return returnType; }
        public LocalDate getReturnDate() { return returnDate; }
        public Long getItemId() { return itemId; }
        public String getItemName() { return itemName; }
        public String getItemCode() { return itemCode; }
        public Long getUserId() { return userId; }
        public String getUserName() { return userName; }
        public String getUserIdNumber() { return userIdNumber; }
        public User.UserType getUserType() { return userType; }
        public String getPerformedBy() { return performedBy; }
        public LocalDateTime getCreatedAt() { return createdAt; }
    }

    // ===========================
    // DASHBOARD RESPONSE
    // ===========================

    public static class DashboardSummaryResponse {
        private long totalStockUnits;
        private long lowStockItems;
        private long registeredUsers;
        private long pendingReturns;
        private long totalTransactions;

        public DashboardSummaryResponse(long totalStockUnits, long lowStockItems,
                                         long registeredUsers, long pendingReturns, long totalTransactions) {
            this.totalStockUnits = totalStockUnits;
            this.lowStockItems = lowStockItems;
            this.registeredUsers = registeredUsers;
            this.pendingReturns = pendingReturns;
            this.totalTransactions = totalTransactions;
        }

        public long getTotalStockUnits() { return totalStockUnits; }
        public long getLowStockItems() { return lowStockItems; }
        public long getRegisteredUsers() { return registeredUsers; }
        public long getPendingReturns() { return pendingReturns; }
        public long getTotalTransactions() { return totalTransactions; }
    }

    // ===========================
    // ANALYTICS RESPONSES
    // ===========================

    public static class AnalyticsItemResponse {
        private String itemName;
        private Long totalIssued;

        public AnalyticsItemResponse(String itemName, Long totalIssued) {
            this.itemName = itemName;
            this.totalIssued = totalIssued;
        }

        public String getItemName() { return itemName; }
        public Long getTotalIssued() { return totalIssued; }
    }

    public static class UserTypeAnalyticsResponse {
        private String userType;
        private Long count;

        public UserTypeAnalyticsResponse(String userType, Long count) {
            this.userType = userType;
            this.count = count;
        }

        public String getUserType() { return userType; }
        public Long getCount() { return count; }
    }

    public static class MonthlyStockResponse {
        private int month;
        private int year;
        private Long totalReceived;

        public MonthlyStockResponse(int month, int year, Long totalReceived) {
            this.month = month;
            this.year = year;
            this.totalReceived = totalReceived;
        }

        public int getMonth() { return month; }
        public int getYear() { return year; }
        public Long getTotalReceived() { return totalReceived; }
    }

    // ===========================
    // ADMIN RESPONSE
    // ===========================

    /** Admin account details (password never exposed) */
    public static class AdminResponse {
        private Long id;
        private String name;
        private String email;
        private String role;
        private LocalDateTime createdAt;

        public static AdminResponse fromEntity(Admin admin) {
            AdminResponse dto = new AdminResponse();
            dto.id = admin.getId();
            dto.name = admin.getName();
            dto.email = admin.getEmail();
            dto.role = admin.getRole();
            dto.createdAt = admin.getCreatedAt();
            return dto;
        }

        public Long getId() { return id; }
        public String getName() { return name; }
        public String getEmail() { return email; }
        public String getRole() { return role; }
        public LocalDateTime getCreatedAt() { return createdAt; }
    }

    // ===========================
    // GENERIC RESPONSE WRAPPER
    // ===========================

    /** Generic success/message response */
    public static class MessageResponse {
        private String message;
        private boolean success;

        public MessageResponse(String message, boolean success) {
            this.message = message;
            this.success = success;
        }

        public String getMessage() { return message; }
        public boolean isSuccess() { return success; }
    }

    // ===========================
    // APPROVAL REQUEST RESPONSE
    // ===========================

    public static class ApprovalResponse {
        private Long id;
        private String requestType; // ADD_ADMIN or DELETE_ADMIN
        private String requestedBy;
        private String status; // PENDING, APPROVED, REJECTED
        // For ADD requests
        private String newAdminName;
        private String newAdminEmail;
        private String newAdminRole;
        // For DELETE requests
        private Long targetAdminId;
        private String targetAdminName;
        private String targetAdminEmail;
        // Review info
        private String reviewedBy;
        private java.time.LocalDateTime reviewedAt;
        private java.time.LocalDateTime createdAt;

        public static ApprovalResponse fromEntity(ApprovalRequest req) {
            ApprovalResponse dto = new ApprovalResponse();
            dto.id = req.getId();
            dto.requestType = req.getRequestType().name();
            dto.requestedBy = req.getRequestedBy();
            dto.status = req.getStatus().name();
            dto.newAdminName = req.getNewAdminName();
            dto.newAdminEmail = req.getNewAdminEmail();
            dto.newAdminRole = req.getNewAdminRole();
            dto.targetAdminId = req.getTargetAdminId();
            dto.targetAdminName = req.getTargetAdminName();
            dto.targetAdminEmail = req.getTargetAdminEmail();
            dto.reviewedBy = req.getReviewedBy();
            dto.reviewedAt = req.getReviewedAt();
            dto.createdAt = req.getCreatedAt();
            return dto;
        }

        public Long getId() { return id; }
        public String getRequestType() { return requestType; }
        public String getRequestedBy() { return requestedBy; }
        public String getStatus() { return status; }
        public String getNewAdminName() { return newAdminName; }
        public String getNewAdminEmail() { return newAdminEmail; }
        public String getNewAdminRole() { return newAdminRole; }
        public Long getTargetAdminId() { return targetAdminId; }
        public String getTargetAdminName() { return targetAdminName; }
        public String getTargetAdminEmail() { return targetAdminEmail; }
        public String getReviewedBy() { return reviewedBy; }
        public java.time.LocalDateTime getReviewedAt() { return reviewedAt; }
        public java.time.LocalDateTime getCreatedAt() { return createdAt; }
    }
}
