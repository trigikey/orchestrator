package com.example.orchestrator.api.dto;

import java.util.List;

public record ResultsResponse(String reportDate, List<ValidationRun> runs) {
}
