package com.lab.asset.repository;

import com.lab.asset.entity.ApprovalRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ApprovalRequestRepository extends JpaRepository<ApprovalRequest, Long> {

    List<ApprovalRequest> findByStatusOrderByCreatedAtDesc(ApprovalRequest.RequestStatus status);

    List<ApprovalRequest> findAllByOrderByCreatedAtDesc();
}
