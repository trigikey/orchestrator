package com.example.orchestrator.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface ValidationProcessRepository extends JpaRepository<ValidationProcess, UUID> {

    List<ValidationProcess> findByReportDateOrderByCreatedAtDescIdDesc(LocalDate reportDate);
}
