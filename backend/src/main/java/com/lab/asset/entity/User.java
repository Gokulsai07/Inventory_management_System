package com.lab.asset.entity;

import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

/**
 * Represents a lab user who can borrow/use items.
 * This is NOT the admin login user - this is a lab member.
 */
@Entity
@Table(name = "users")
@EntityListeners(AuditingEntityListener.class)
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Full name of the user */
    @Column(nullable = false)
    private String name;

    /** Institutional ID (e.g., student roll number or employee ID) */
    @Column(unique = true, nullable = false)
    private String idNumber;

    /** Type determines branch validation rules */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserType type;

    /**
     * Branch is REQUIRED for STUDENT and HOD.
     * OPTIONAL for FACULTY and LAB_ASSISTANT.
     * Validation is enforced in the service layer, not here.
     */
    private String branch;

    @Column(nullable = false)
    private String mobile;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Gender gender;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    /**
     * Enum for user types in the institution.
     */
    public enum UserType {
        STUDENT,
        FACULTY,
        HOD,
        LAB_ASSISTANT
    }

    public enum Gender {
        MALE, FEMALE, OTHER
    }

    // ===== Constructors =====

    public User() {}

    public User(String name, String idNumber, UserType type, String branch, String mobile, Gender gender) {
        this.name = name;
        this.idNumber = idNumber;
        this.type = type;
        this.branch = branch;
        this.mobile = mobile;
        this.gender = gender;
    }

    // ===== Getters and Setters =====

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getIdNumber() { return idNumber; }
    public void setIdNumber(String idNumber) { this.idNumber = idNumber; }

    public UserType getType() { return type; }
    public void setType(UserType type) { this.type = type; }

    public String getBranch() { return branch; }
    public void setBranch(String branch) { this.branch = branch; }

    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }

    public Gender getGender() { return gender; }
    public void setGender(Gender gender) { this.gender = gender; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
