package com.example.orchestrator.persistence;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface ValidationProcessRepository extends JpaRepository<ValidationProcess, UUID> {

    List<ValidationProcess> findByReportDateOrderByCreatedAtDescIdDesc(LocalDate reportDate);

    @Query("select distinct p.reportDate from ValidationProcess p order by p.reportDate desc")
    List<LocalDate> findRecentReportDates(Pageable pageable);
}
