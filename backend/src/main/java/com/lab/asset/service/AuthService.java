package com.lab.asset.service;

import com.lab.asset.dto.RequestDTOs;
import com.lab.asset.dto.ResponseDTOs;
import com.lab.asset.entity.Admin;
import com.lab.asset.exception.DuplicateResourceException;
import com.lab.asset.repository.AdminRepository;
import com.lab.asset.security.JwtUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * Service handling authentication operations.
 * - Login: validates credentials, generates JWT
 * - Register: creates new admin account
 */
@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final AuthenticationManager authenticationManager;
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    /** Constructor injection - no field injection used */
    public AuthService(
        AuthenticationManager authenticationManager,
        AdminRepository adminRepository,
        PasswordEncoder passwordEncoder,
        JwtUtils jwtUtils
    ) {
        this.authenticationManager = authenticationManager;
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
    }

    /**
     * Authenticate admin with email/password and return JWT token.
     * Spring's AuthenticationManager handles password verification.
     */
    public ResponseDTOs.AuthResponse login(RequestDTOs.LoginRequest request) {
        log.info("Login attempt for email: {}", request.getEmail());

        // Spring Security validates credentials - throws BadCredentialsException if wrong
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        // Store authentication in security context
        SecurityContextHolder.getContext().setAuthentication(authentication);

        // Generate JWT token
        String jwt = jwtUtils.generateToken(request.getEmail());

        // Fetch admin name for the response
        Admin admin = adminRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new RuntimeException("Admin not found after authentication"));

        log.info("Login successful for: {}", request.getEmail());
        return new ResponseDTOs.AuthResponse(jwt, admin.getEmail(), admin.getName(), admin.getRole());
    }

    /**
     * Register a new admin account.
     * Password is hashed with BCrypt before storage.
     */
    public ResponseDTOs.MessageResponse register(RequestDTOs.RegisterRequest request) {
        log.info("Registering new admin: {}", request.getEmail());

        // Check for duplicate email
        if (adminRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Admin with email '" + request.getEmail() + "' already exists");
        }

        // Hash password with BCrypt
        Admin admin = new Admin(
            request.getName(),
            request.getEmail(),
            request.getIdNumber(),
            passwordEncoder.encode(request.getPassword())
        );

        // Set role/access level (default to FULL_ACCESS if not specified)
        if (request.getRole() != null && !request.getRole().isBlank()) {
            admin.setRole(request.getRole());
        } else {
            admin.setRole("FULL_ACCESS");
        }

        adminRepository.save(admin);
        log.info("Admin registered successfully: {} with role: {}", request.getEmail(), admin.getRole());

        return new ResponseDTOs.MessageResponse("Admin registered successfully", true);
    }
}
