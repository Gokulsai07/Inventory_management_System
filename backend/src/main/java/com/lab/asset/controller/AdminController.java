package com.lab.asset.controller;

import com.lab.asset.dto.RequestDTOs;
import com.lab.asset.dto.ResponseDTOs;
import com.lab.asset.entity.Admin;
import com.lab.asset.entity.ApprovalRequest;
import com.lab.asset.exception.BusinessException;
import com.lab.asset.repository.AdminRepository;
import com.lab.asset.repository.ApprovalRequestRepository;
import com.lab.asset.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Admin account management controller.
 * Main admin (admin@lab.com) can create/delete directly.
 * Other FULL_ACCESS admins must go through approval workflow.
 */
@RestController
@RequestMapping("/api/admins")
@Tag(name = "Admin Management", description = "Manage admin accounts and access")
public class AdminController {

    private static final Logger log = LoggerFactory.getLogger(AdminController.class);
    private static final String MAIN_ADMIN_EMAIL = "admin@lab.com";

    private final AdminRepository adminRepository;
    private final AuthService authService;
    private final ApprovalRequestRepository approvalRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminController(
        AdminRepository adminRepository,
        AuthService authService,
        ApprovalRequestRepository approvalRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.adminRepository = adminRepository;
        this.authService = authService;
        this.approvalRepository = approvalRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    @Operation(summary = "List all admin accounts")
    public ResponseEntity<List<ResponseDTOs.AdminResponse>> getAllAdmins() {
        List<ResponseDTOs.AdminResponse> admins = adminRepository.findAll().stream()
            .map(ResponseDTOs.AdminResponse::fromEntity)
            .collect(Collectors.toList());
        return ResponseEntity.ok(admins);
    }

    @PostMapping
    @Operation(summary = "Create a new admin (main admin: direct, others: requires approval)")
    public ResponseEntity<ResponseDTOs.MessageResponse> createAdmin(
        @RequestBody RequestDTOs.RegisterRequest request
    ) {
        String currentEmail = SecurityContextHolder.getContext().getAuthentication().getName();

        // Main admin can create directly
        if (MAIN_ADMIN_EMAIL.equalsIgnoreCase(currentEmail)) {
            return ResponseEntity.ok(authService.register(request));
        }

        // Check that requesting admin has FULL_ACCESS
        Admin currentAdmin = adminRepository.findByEmail(currentEmail)
            .orElseThrow(() -> new RuntimeException("Current admin not found"));
        String role = currentAdmin.getRole();
        if (!"FULL_ACCESS".equals(role) && !"ROLE_ADMIN".equals(role)) {
            throw new BusinessException("You do not have permission to add employees.");
        }

        // Check if email already exists
        if (adminRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new BusinessException("Email already registered: " + request.getEmail());
        }

        // Create an approval request instead of directly adding
        ApprovalRequest approval = new ApprovalRequest();
        approval.setRequestType(ApprovalRequest.RequestType.ADD_ADMIN);
        approval.setRequestedBy(currentEmail);
        approval.setNewAdminName(request.getName());
        approval.setNewAdminEmail(request.getEmail());
        approval.setNewAdminIdNumber(request.getIdNumber());
        approval.setNewAdminPassword(passwordEncoder.encode(request.getPassword()));
        approval.setNewAdminRole(request.getRole() != null ? request.getRole() : "VIEW_ONLY");
        approvalRepository.save(approval);

        log.info("Approval request created by {} to add admin {}", currentEmail, request.getEmail());
        return ResponseEntity.ok(new ResponseDTOs.MessageResponse(
            "Request to add '" + request.getName() + "' sent for main admin approval.", true));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an admin (main admin: direct, others: requires approval)")
    public ResponseEntity<ResponseDTOs.MessageResponse> deleteAdmin(@PathVariable Long id) {
        log.info("Delete request for admin ID: {}", id);

        Admin targetAdmin = adminRepository.findById(id)
            .orElseThrow(() -> new com.lab.asset.exception.ResourceNotFoundException("Admin not found with ID: " + id));

        // RULE 1: Main admin can NEVER be deleted
        if (MAIN_ADMIN_EMAIL.equalsIgnoreCase(targetAdmin.getEmail())) {
            throw new BusinessException("The main admin account cannot be deleted.");
        }

        String currentEmail = SecurityContextHolder.getContext().getAuthentication().getName();

        // RULE 2: Cannot delete yourself
        if (targetAdmin.getEmail().equals(currentEmail)) {
            throw new BusinessException("You cannot delete your own account.");
        }

        // RULE 3: Must have FULL_ACCESS
        Admin currentAdmin = adminRepository.findByEmail(currentEmail)
            .orElseThrow(() -> new RuntimeException("Current admin not found"));
        String role = currentAdmin.getRole();
        if (!"FULL_ACCESS".equals(role) && !"ROLE_ADMIN".equals(role)) {
            throw new BusinessException("Only admins with Full Access can remove employees.");
        }

        // Main admin can delete directly
        if (MAIN_ADMIN_EMAIL.equalsIgnoreCase(currentEmail)) {
            adminRepository.delete(targetAdmin);
            log.info("Admin deleted directly by main admin: {}", targetAdmin.getEmail());
            return ResponseEntity.ok(new ResponseDTOs.MessageResponse(
                "Admin '" + targetAdmin.getName() + "' deleted successfully", true));
        }

        // Other FULL_ACCESS admins need approval
        ApprovalRequest approval = new ApprovalRequest();
        approval.setRequestType(ApprovalRequest.RequestType.DELETE_ADMIN);
        approval.setRequestedBy(currentEmail);
        approval.setTargetAdminId(targetAdmin.getId());
        approval.setTargetAdminName(targetAdmin.getName());
        approval.setTargetAdminEmail(targetAdmin.getEmail());
        approvalRepository.save(approval);

        log.info("Approval request created by {} to delete admin {}", currentEmail, targetAdmin.getEmail());
        return ResponseEntity.ok(new ResponseDTOs.MessageResponse(
            "Request to remove '" + targetAdmin.getName() + "' sent for main admin approval.", true));
    }
}
