package com.railway.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public record BookingRequest(
    @NotNull(message = "Passenger ID is required")
    Long passengerId,

    @NotNull(message = "Booking date is required")
    LocalDate bookingDate,

    @NotNull(message = "Journey date is required")
    LocalDate journeyDate,

    @NotBlank(message = "Class is required")
    String bookingClass,

    @NotNull(message = "Total amount is required")
    @DecimalMin(value = "0.0", inclusive = true, message = "Total amount must be zero or positive")
    BigDecimal totalAmount,

    @NotBlank(message = "Status is required")
    String status
) {
}
