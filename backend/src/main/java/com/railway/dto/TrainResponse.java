package com.railway.dto;

import java.util.List;

public record TrainResponse(
    Long trainId,
    String trainName,
    String trainType,
    Integer totalCoaches,
    List<StationSummaryDto> stations,
    long ticketCount
) {
}
