package com.lab.asset.controller;

import com.lab.asset.dto.RequestDTOs;
import com.lab.asset.dto.ResponseDTOs;
import com.lab.asset.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

/**
 * Lab User management controller.
 * Handles user registration and lookup by ID number.
 */
@RestController
@RequestMapping("/api/users")
@Tag(name = "Users", description = "Lab user registration and lookup")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    @Operation(summary = "Register a new lab user")
    public ResponseEntity<ResponseDTOs.UserResponse> registerUser(
        @Valid @RequestBody RequestDTOs.UserRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.registerUser(request));
    }

    @GetMapping("/lookup")
    @Operation(summary = "Find user by institutional ID number")
    public ResponseEntity<?> findByIdNumber(@RequestParam String idNumber) {
        Optional<ResponseDTOs.UserResponse> user = userService.findByIdNumber(idNumber);
        if (user.isPresent()) {
            return ResponseEntity.ok(user.get());
        }
        // Return 404 with message - frontend uses this to show registration form
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(new ResponseDTOs.MessageResponse("User not found with ID: " + idNumber, false));
    }
}
