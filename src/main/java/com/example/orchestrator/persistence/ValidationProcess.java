package com.example.orchestrator.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/** Одна проверка, привязанная к дате отчёта. */
@Entity
@Table(
        name = "validation_process",
        indexes = @Index(name = "idx_validation_process_report_date", columnList = "report_date"))
public class ValidationProcess {

    @Id
    @Column(name = "process_id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "report_date", nullable = false)
    private LocalDate reportDate;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected ValidationProcess() {
    }

    public ValidationProcess(LocalDate reportDate) {
        this.reportDate = reportDate;
        this.createdAt = Instant.now();
    }

    @PrePersist
    void assignId() {
        if (id == null) {
            id = UUID.randomUUID();
        }
    }

    public UUID getId() {
        return id;
    }

    public LocalDate getReportDate() {
        return reportDate;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
