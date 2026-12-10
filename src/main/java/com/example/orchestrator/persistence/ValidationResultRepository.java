package com.example.orchestrator.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ValidationResultRepository extends JpaRepository<ValidationResult, Long> {

    List<ValidationResult> findByProcess_IdOrderByIdAsc(Long processId);
}
