package com.example.orchestrator.api;

import com.example.orchestrator.api.dto.HealthResponse;
import com.example.orchestrator.api.dto.ResultsResponse;
import com.example.orchestrator.api.dto.ServiceInfo;
import com.example.orchestrator.api.dto.TableInfo;
import com.example.orchestrator.api.dto.ValidationResponse;
import com.example.orchestrator.persistence.SavedResultsService;
import com.example.orchestrator.rules.BusinessService;
import com.example.orchestrator.rules.HardcodedRules;
import com.example.orchestrator.rules.TableSchema;
import com.example.orchestrator.validation.ValidationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api")
public class ApiController {

    private final ValidationService validationService;
    private final SavedResultsService savedResultsService;

    public ApiController(ValidationService validationService, SavedResultsService savedResultsService) {
        this.validationService = validationService;
        this.savedResultsService = savedResultsService;
    }

    @GetMapping("/health")
    public HealthResponse health() {
        return HealthResponse.ok();
    }

    @GetMapping("/tables")
    public List<TableInfo> tables() {
        return HardcodedRules.tables().stream().map(this::toTableInfo).toList();
    }

    @GetMapping("/services")
    public List<ServiceInfo> services() {
        return BusinessService.all().stream()
                .map(service -> new ServiceInfo(
                        service.name(),
                        service.displayName(),
                        service.tables()))
                .toList();
    }

    @GetMapping("/results/dates")
    public List<String> resultDates() {
        return savedResultsService.findRecentDates(10);
    }

    @GetMapping("/results")
    public ResultsResponse results(
            @RequestParam("reportDate")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate reportDate) {
        return savedResultsService.findByDate(reportDate);
    }

    @PostMapping(value = "/validate", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ValidationResponse validate(
            @RequestParam("files") List<MultipartFile> files,
            @RequestParam("reportDate")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate reportDate,
            @RequestParam("services") List<String> serviceCodes) {
        List<MultipartFile> nonEmpty = files.stream().filter(file -> file != null && !file.isEmpty()).toList();

        if (nonEmpty.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }

        Set<BusinessService> services = new LinkedHashSet<>();
        for (String code : serviceCodes) {
            try {
                services.add(BusinessService.fromCode(code));
            } catch (IllegalArgumentException ex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, ex.getMessage());
            }
        }
        if (services.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Нужно выбрать хотя бы один сервис проверки.");
        }

        return validationService.validate(nonEmpty, reportDate, services);
    }

    private TableInfo toTableInfo(TableSchema schema) {
        return new TableInfo(
                schema.name(),
                schema.category(),
                schema.columnCount(),
                schema.files());
    }
}
