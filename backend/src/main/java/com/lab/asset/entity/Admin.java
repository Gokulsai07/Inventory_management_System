package com.lab.asset.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Admin account used for system login.
 * Separate from User entity (which represents lab members).
 * Only ADMINs can log into the system.
 */
@Entity
@Table(name = "admins")
public class Admin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    /** Email used for login */
    @Column(unique = true, nullable = false)
    private String email;

    /** Institutional ID Number */
    @Column(nullable = false)
    private String idNumber;

    /** BCrypt hashed password - never store plain text */
    @Column(nullable = false)
    private String password;

    /** Role/access level: FULL_ACCESS, INVENTORY_MANAGE, STOCK_ENTRY, ISSUE_MANAGE, VIEW_ONLY */
    @Column(nullable = false)
    private String role = "FULL_ACCESS";

    @Column(updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    // ===== Constructors =====

    public Admin() {}

    public Admin(String name, String email, String idNumber, String password) {
        this.name = name;
        this.email = email;
        this.idNumber = idNumber;
        this.password = password;
    }

    // ===== Getters and Setters =====

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getIdNumber() { return idNumber; }
    public void setIdNumber(String idNumber) { this.idNumber = idNumber; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
