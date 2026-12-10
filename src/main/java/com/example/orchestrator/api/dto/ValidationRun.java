package com.example.orchestrator.api.dto;

import java.util.List;

public record ValidationRun(String createdAt, List<FileReport> files, Summary summary) {
}
