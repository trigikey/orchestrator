package com.example.orchestrator.validation;

import com.example.orchestrator.api.dto.FileReport;
import com.example.orchestrator.api.dto.Summary;
import com.example.orchestrator.api.dto.ValidationResponse;
import com.example.orchestrator.persistence.ValidationReportPersistence;
import com.example.orchestrator.rules.BusinessService;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.InputStream;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Service
public class ValidationService {

    private final WorkbookValidator workbookValidator = new WorkbookValidator();
    private final ValidationReportPersistence persistence;

    public ValidationService(ValidationReportPersistence persistence) {
        this.persistence = persistence;
    }

    public ValidationResponse validate(
            List<MultipartFile> files,
            LocalDate reportDate,
            Set<BusinessService> services) {
        Set<String> allowedTables = BusinessService.tablesFor(services);
        List<FileReport> reports = new ArrayList<>();
        int ok = 0;
        int withErrors = 0;
        int unrecognized = 0;
        int failed = 0;
        int totalIssues = 0;

        for (MultipartFile file : files) {
            if (file == null || file.isEmpty()) {
                continue;
            }
            String fileName = fileName(file);
            String table = workbookValidator.tableNameByFileName(fileName);
            if (table.isEmpty() || !allowedTables.contains(table)) {
                continue;
            }
            FileReport report = validateFile(file);
            reports.add(report);
            totalIssues += report.errorCount();
            switch (report.status()) {
                case "OK" -> ok++;
                case "ERRORS" -> withErrors++;
                case "UNRECOGNIZED" -> unrecognized++;
                case "FAILED" -> failed++;
                default -> {
                    // неизвестный статус невозможен
                }
            }
        }

        if (reports.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ни один загруженный файл не относится к выбранным сервисам.");
        }

        Summary summary = new Summary(
                reports.size(),
                ok,
                withErrors,
                unrecognized,
                failed,
                totalIssues);

        persistence.save(reportDate, reports);
        return new ValidationResponse(reports, summary);
    }

    private FileReport validateFile(MultipartFile file) {
        String fileName = fileName(file);
        try (InputStream input = file.getInputStream();
             Workbook workbook = WorkbookFactory.create(input)) {
            return workbookValidator.validate(fileName, workbook);
        } catch (Exception ex) {
            String detail = ex.getMessage();
            if (detail == null || detail.isBlank()) {
                detail = ex.getClass().getSimpleName();
            }
            return new FileReport(
                    fileName,
                    "",
                    false,
                    "FAILED",
                    "Не удалось прочитать файл: " + detail,
                    0,
                    0,
                    0,
                    0,
                    List.of(),
                    List.of());
        }
    }

    private String fileName(MultipartFile file) {
        String name = file.getOriginalFilename();
        if (name == null || name.isBlank()) {
            return "без имени";
        }
        return name;
    }
}
