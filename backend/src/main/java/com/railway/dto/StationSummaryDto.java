package com.railway.dto;

public record StationSummaryDto(
    Long stationId,
    String stationName,
    String stationLocation,
    String city,
    String state
) {
}
