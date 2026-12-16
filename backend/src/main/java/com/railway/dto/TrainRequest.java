package com.railway.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.Set;

public record TrainRequest(
    @NotBlank(message = "Train name is required")
    String trainName,

    @NotBlank(message = "Train type is required")
    String trainType,

    @NotNull(message = "Total coaches is required")
    @Min(value = 1, message = "Total coaches must be at least 1")
    Integer totalCoaches,

    Set<Long> stationIds
) {
}
