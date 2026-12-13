package com.example.orchestrator.rules;

import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/** Два бизнес-сервиса, проверки которых поддерживает оркестратор. */
public enum BusinessService {

    BROKER_RISK_INTERNAL_METHODOLOGY(
            "Расчет рыночных рисков брокерского бизнеса по внутренней методологии",
            List.of(
                    "cbonds_tradings_stocks",
                    "olb_rtscontract",
                    "olb_rtsposition",
                    "olb_rtsclients",
                    "olb_rtsparameters")),

    TRADING_BOOK_INTERNAL_MODELS(
            "Расчет рыночного риска торговой книги по внутренним моделям",
            List.of(
                    "cbonds_tradings_stocks",
                    "calypso_live_trades",
                    "calypso_marketdataexportreport_vtb_allcurvesquotes",
                    "calypso_pao_mortage_amortization",
                    "calypso_mrm_qrm_pao_check_livetrades",
                    "calypso_riskmeasure",
                    "calypso_riskmeasureelement",
                    "calypso_rmdataitems",
                    "calypso_repo_trades",
                    "calypso_trade",
                    "calypso_vtb_securities_positions",
                    "rudata_ratingshistory",
                    "cbonds_trading_grounds"));

    private final String displayName;
    private final List<String> tables;

    BusinessService(String displayName, List<String> tables) {
        this.displayName = displayName;
        this.tables = List.copyOf(tables);
    }

    public String displayName() {
        return displayName;
    }

    public List<String> tables() {
        return tables;
    }

    public static BusinessService fromCode(String code) {
        if (code != null) {
            String normalized = code.trim();
            for (BusinessService service : values()) {
                if (service.name().equals(normalized)) {
                    return service;
                }
            }
        }
        throw new IllegalArgumentException("Неизвестный код сервиса: " + code);
    }

    public static Set<String> tablesFor(Set<BusinessService> services) {
        Set<String> result = new LinkedHashSet<>();
        for (BusinessService service : services) {
            result.addAll(service.tables);
        }
        return result;
    }

    public static List<BusinessService> all() {
        return Arrays.asList(values());
    }
}
