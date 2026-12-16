package com.railway.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record PlatformAllocationResponse(
    Long allocationId,
    Long stationId,
    String stationName,
    String stationCity,
    LocalTime arrivalTime,
    LocalTime departureTime,
    LocalDate allocatedDate,
    List<TicketSummaryDto> tickets
) {
}
