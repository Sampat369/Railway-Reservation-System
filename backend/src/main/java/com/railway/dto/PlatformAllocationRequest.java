package com.railway.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Set;

public record PlatformAllocationRequest(
    @NotNull(message = "Station ID is required")
    Long stationId,

    @NotNull(message = "Arrival time is required")
    LocalTime arrivalTime,

    @NotNull(message = "Departure time is required")
    LocalTime departureTime,

    @NotNull(message = "Allocated date is required")
    LocalDate allocatedDate,

    Set<Long> ticketIds
) {
}
