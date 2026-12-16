package com.railway.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record StationRequest(
    @NotBlank(message = "Station location is required")
    String stationLocation,

    @NotBlank(message = "Station name is required")
    String stationName,

    @NotBlank(message = "City is required")
    String city,

    @NotBlank(message = "State is required")
    String state,

    List<@NotBlank(message = "Facility name cannot be blank") String> facilities
) {
}
