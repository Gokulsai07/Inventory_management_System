package com.lab.asset.repository;

import com.lab.asset.entity.IssueRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

/** Repository for item issue/return records */
@Repository
public interface IssueRecordRepository extends JpaRepository<IssueRecord, Long> {

    /**
     * Pending returns = RETURNABLE items that haven't been returned yet.
     * NON_RETURNABLE items are excluded from this count.
     */
    @Query("SELECT ir FROM IssueRecord ir " +
           "WHERE ir.returnType = 'RETURNABLE' AND ir.status = 'ISSUED' " +
           "ORDER BY ir.issueDate DESC")
    List<IssueRecord> findPendingReturns();

    /** Count for dashboard card */
    @Query("SELECT COUNT(ir) FROM IssueRecord ir " +
           "WHERE ir.returnType = 'RETURNABLE' AND ir.status = 'ISSUED'")
    long countPendingReturns();

    /** Total transactions = all issue records */
    long count();

    /** Most issued items (for analytics bar chart) */
    @Query("SELECT ir.item.name, SUM(ir.quantity) as total " +
           "FROM IssueRecord ir " +
           "GROUP BY ir.item.id, ir.item.name " +
           "ORDER BY total DESC")
    List<Object[]> findMostIssuedItems(Pageable pageable);

    /** Usage grouped by user type (for analytics pie chart) */
    @Query("SELECT ir.user.type, COUNT(ir) as total " +
           "FROM IssueRecord ir " +
           "GROUP BY ir.user.type")
    List<Object[]> findUsageByUserType();

    /** All records for CSV export */
    List<IssueRecord> findAllByOrderByIssueDateDesc();

    /** Paginated list for the issue/return management page */
    Page<IssueRecord> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
