package com.example.orchestrator.persistence;

import com.example.orchestrator.api.dto.FileReport;
import com.example.orchestrator.api.dto.ResultsResponse;
import com.example.orchestrator.api.dto.Summary;
import com.example.orchestrator.api.dto.ValidationRun;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/** Читает сохранённые проверки за дату. */
@Service
public class SavedResultsService {

    private final ValidationProcessRepository processRepository;
    private final ValidationResultRepository resultRepository;
    private final ObjectMapper objectMapper;

    public SavedResultsService(
            ValidationProcessRepository processRepository,
            ValidationResultRepository resultRepository,
            ObjectMapper objectMapper) {
        this.processRepository = processRepository;
        this.resultRepository = resultRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<String> findRecentDates(int limit) {
        return processRepository
                .findRecentReportDates(PageRequest.of(0, limit))
                .stream()
                .map(LocalDate::toString)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResultsResponse findByDate(LocalDate reportDate) {        List<ValidationProcess> processes =
                processRepository.findByReportDateOrderByCreatedAtDescIdDesc(reportDate);

        List<ValidationRun> runs = new ArrayList<>(processes.size());
        for (ValidationProcess process : processes) {
            List<FileReport> files = resultRepository
                    .findByProcess_IdOrderByIdAsc(process.getId())
                    .stream()
                    .map(result -> fromJson(result.getReportJson()))
                    .toList();
            runs.add(new ValidationRun(
                    process.getCreatedAt().toString(),
                    files,
                    summarize(files)));
        }
        return new ResultsResponse(reportDate.toString(), runs);
    }

    private FileReport fromJson(String json) {
        try {
            return objectMapper.readValue(json, FileReport.class);
        } catch (JacksonException ex) {
            throw new IllegalStateException("Не удалось прочитать сохранённый результат проверки", ex);
        }
    }

    private Summary summarize(List<FileReport> files) {
        int ok = 0;
        int withErrors = 0;
        int unrecognized = 0;
        int failed = 0;
        int totalIssues = 0;

        for (FileReport file : files) {
            totalIssues += file.errorCount();
            switch (file.status()) {
                case "OK" -> ok++;
                case "ERRORS" -> withErrors++;
                case "UNRECOGNIZED" -> unrecognized++;
                case "FAILED" -> failed++;
                default -> {
                    // неизвестный статус невозможен
                }
            }
        }

        return new Summary(
                files.size(),
                ok,
                withErrors,
                unrecognized,
                failed,
                totalIssues);
    }
}
