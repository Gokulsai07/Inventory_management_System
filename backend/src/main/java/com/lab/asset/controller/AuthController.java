package com.lab.asset.controller;

import com.lab.asset.dto.RequestDTOs;
import com.lab.asset.dto.ResponseDTOs;
import com.lab.asset.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Authentication controller.
 * Endpoints: POST /api/auth/login, POST /api/auth/register
 * These are PUBLIC endpoints (no JWT required).
 */
@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Login and admin registration")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    @Operation(summary = "Admin login - returns JWT token")
    public ResponseEntity<ResponseDTOs.AuthResponse> login(@Valid @RequestBody RequestDTOs.LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register")
    @Operation(summary = "Register new admin (admin only)")
    public ResponseEntity<ResponseDTOs.MessageResponse> register(@Valid @RequestBody RequestDTOs.RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }
}
