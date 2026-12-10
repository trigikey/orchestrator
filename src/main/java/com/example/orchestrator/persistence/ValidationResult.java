package com.example.orchestrator.persistence;

import com.example.orchestrator.api.dto.FileReport;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(
        name = "validation_result",
        indexes = @Index(name = "idx_validation_result_process_id", columnList = "process_id"))
public class ValidationResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "result_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "process_id", nullable = false)
    private ValidationProcess process;

    @Column(name = "file_name", nullable = false, columnDefinition = "text")
    private String fileName;

    @Column(name = "table_name", nullable = false, columnDefinition = "text")
    private String tableName;

    @Column(nullable = false)
    private boolean recognized;

    @Column(nullable = false, length = 32)
    private String status;

    @Column(nullable = false, columnDefinition = "text")
    private String message;

    @Column(name = "rows_count", nullable = false)
    private int rows;

    @Column(name = "columns_count", nullable = false)
    private int columns;

    @Column(name = "error_count", nullable = false)
    private int errorCount;

    @Column(name = "columns_with_errors", nullable = false)
    private int columnsWithErrors;

    @Column(name = "report_json", nullable = false, columnDefinition = "text")
    private String reportJson;

    protected ValidationResult() {
    }

    public ValidationResult(ValidationProcess process, FileReport report, String reportJson) {
        this.process = process;
        this.fileName = report.fileName();
        this.tableName = report.table();
        this.recognized = report.recognized();
        this.status = report.status();
        this.message = report.message();
        this.rows = report.rows();
        this.columns = report.columns();
        this.errorCount = report.errorCount();
        this.columnsWithErrors = report.columnsWithErrors();
        this.reportJson = reportJson;
    }

    public Long getId() {
        return id;
    }

    public ValidationProcess getProcess() {
        return process;
    }

    public String getFileName() {
        return fileName;
    }

    public String getTableName() {
        return tableName;
    }

    public boolean isRecognized() {
        return recognized;
    }

    public String getStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public int getRows() {
        return rows;
    }

    public int getColumns() {
        return columns;
    }

    public int getErrorCount() {
        return errorCount;
    }

    public int getColumnsWithErrors() {
        return columnsWithErrors;
    }

    public String getReportJson() {
        return reportJson;
    }
}
