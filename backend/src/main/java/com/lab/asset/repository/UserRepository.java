package com.lab.asset.repository;

import com.lab.asset.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/** Repository for lab Users (not admin accounts) */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByIdNumber(String idNumber);

    boolean existsByIdNumber(String idNumber);

    boolean existsByMobile(String mobile);
}
