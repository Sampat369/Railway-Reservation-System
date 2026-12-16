package com.railway.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

public record TicketRequest(
    @NotNull(message = "Booking ID is required")
    Long bookingId,

    @NotNull(message = "Train ID is required")
    Long trainId,

    Long allocationId,

    @NotEmpty(message = "At least one PNR value is required")
    List<@NotBlank(message = "PNR value cannot be blank") String> pnrs,

    @NotBlank(message = "Seat number is required")
    String seatNumber,

    @NotNull(message = "Fare is required")
    @DecimalMin(value = "0.0", inclusive = true, message = "Fare must be zero or positive")
    BigDecimal fare,

    @NotBlank(message = "Ticket status is required")
    String status
) {
}
