package com.example.orchestrator.persistence;

import com.example.orchestrator.api.dto.FileReport;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class ValidationReportPersistence {

    private final ValidationProcessRepository processRepository;
    private final ValidationResultRepository resultRepository;
    private final ObjectMapper objectMapper;

    public ValidationReportPersistence(
            ValidationProcessRepository processRepository,
            ValidationResultRepository resultRepository,
            ObjectMapper objectMapper) {
        this.processRepository = processRepository;
        this.resultRepository = resultRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public void save(LocalDate reportDate, List<FileReport> reports) {
        ValidationProcess process = processRepository.save(new ValidationProcess(reportDate));

        List<ValidationResult> results = new ArrayList<>(reports.size());
        for (FileReport report : reports) {
            results.add(new ValidationResult(process, report, toJson(report)));
        }
        resultRepository.saveAll(results);
    }

    private String toJson(FileReport report) {
        try {
            return objectMapper.writeValueAsString(report);
        } catch (JacksonException ex) {
            throw new IllegalStateException("Не удалось сериализовать результат проверки", ex);
        }
    }
}
