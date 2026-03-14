package com.lab.asset.repository;

import com.lab.asset.entity.StockEntry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

/** Repository for stock replenishment records */
@Repository
public interface StockEntryRepository extends JpaRepository<StockEntry, Long> {

    // Recent entries for the "Enter Stock" page sidebar
    Page<StockEntry> findAllByOrderByCreatedAtDesc(Pageable pageable);

    // Monthly stock received (for analytics line chart)
    @Query("SELECT FUNCTION('MONTH', se.suppliedDate) as month, " +
           "FUNCTION('YEAR', se.suppliedDate) as year, " +
           "SUM(se.quantitySupplied) as total " +
           "FROM StockEntry se " +
           "WHERE FUNCTION('YEAR', se.suppliedDate) = FUNCTION('YEAR', CURRENT_DATE) " +
           "GROUP BY FUNCTION('YEAR', se.suppliedDate), FUNCTION('MONTH', se.suppliedDate) " +
           "ORDER BY month")
    List<Object[]> findMonthlyStockData();

    // All entries for CSV export
    List<StockEntry> findAllByOrderBySuppliedDateDesc();
}
