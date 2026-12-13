package com.example.orchestrator.api.dto;

import java.util.List;

public record ServiceInfo(String code, String name, List<String> tables) {
}
