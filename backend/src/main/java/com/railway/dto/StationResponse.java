package com.railway.dto;

import java.util.List;

public record StationResponse(
    Long stationId,
    String stationLocation,
    String stationName,
    String city,
    String state,
    List<String> facilities,
    List<TrainSummaryDto> trains,
    long allocationCount
) {
}
