package com.example.orchestrator.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface ValidationProcessRepository extends JpaRepository<ValidationProcess, Long> {

    List<ValidationProcess> findByReportDateOrderByCreatedAtDescIdDesc(LocalDate reportDate);
}
