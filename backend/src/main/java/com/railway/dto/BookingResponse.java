package com.railway.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record BookingResponse(
    Long bookingId,
    Long passengerId,
    String passengerName,
    String passengerEmail,
    LocalDate bookingDate,
    LocalDate journeyDate,
    String journeyDuration,
    Long journeyDurationMinutes,
    String bookingClass,
    BigDecimal totalAmount,
    String status,
    int ticketCount
) {
}
