package com.lab.asset.service;

import com.lab.asset.dto.RequestDTOs;
import com.lab.asset.dto.ResponseDTOs;
import com.lab.asset.entity.User;
import com.lab.asset.exception.BusinessException;
import com.lab.asset.exception.DuplicateResourceException;
import com.lab.asset.exception.ResourceNotFoundException;
import com.lab.asset.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.Optional;

/**
 * Service for lab user management.
 * 
 * IMPORTANT: Branch validation is done here in the service layer:
 * - STUDENT and HOD → branch is REQUIRED
 * - FACULTY and LAB_ASSISTANT → branch is OPTIONAL
 */
@Service
@Transactional
public class UserService {

    private static final Logger log = LoggerFactory.getLogger(UserService.class);

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /** Register a new lab user */
    public ResponseDTOs.UserResponse registerUser(RequestDTOs.UserRequest request) {
        log.info("Registering user with ID number: {}", request.getIdNumber());

        // Validate branch based on user type (service-layer validation)
        validateBranch(request.getType(), request.getBranch());

        // Check duplicates
        if (userRepository.existsByIdNumber(request.getIdNumber())) {
            throw new DuplicateResourceException("User with ID number '" + request.getIdNumber() + "' already exists");
        }
        if (userRepository.existsByMobile(request.getMobile())) {
            throw new DuplicateResourceException("User with mobile '" + request.getMobile() + "' already exists");
        }

        User user = new User(
            request.getName(),
            request.getIdNumber(),
            request.getType(),
            request.getBranch(),
            request.getMobile(),
            request.getGender()
        );

        User saved = userRepository.save(user);
        log.info("User registered with ID: {}", saved.getId());
        return ResponseDTOs.UserResponse.fromEntity(saved);
    }

    /** Find user by institutional ID number (for issue page search) */
    @Transactional(readOnly = true)
    public Optional<ResponseDTOs.UserResponse> findByIdNumber(String idNumber) {
        return userRepository.findByIdNumber(idNumber)
            .map(ResponseDTOs.UserResponse::fromEntity);
    }

    /** Get user entity by ID (used internally) */
    public User findUserById(Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + id));
    }

    /** Get total count of registered users */
    @Transactional(readOnly = true)
    public long getUserCount() {
        return userRepository.count();
    }

    /**
     * Conditional branch validation:
     * - STUDENT → branch is MANDATORY
     * - HOD → branch is MANDATORY
     * - FACULTY → branch is optional
     * - LAB_ASSISTANT → branch is optional
     */
    private void validateBranch(User.UserType type, String branch) {
        boolean branchRequired = (type == User.UserType.STUDENT || type == User.UserType.HOD);

        if (branchRequired && !StringUtils.hasText(branch)) {
            throw new BusinessException(
                "Branch is required for " + type + ". Please provide a branch name."
            );
        }

        log.debug("Branch validation passed for type: {}, branch: {}", type, branch);
    }
}
