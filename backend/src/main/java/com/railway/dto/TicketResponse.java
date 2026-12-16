package com.railway.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record TicketResponse(
    Long ticketId,
    Long bookingId,
    String bookingStatus,
    String passengerName,
    Long trainId,
    String trainName,
    String trainType,
    Long allocationId,
    String allocationStationName,
    LocalDate allocationDate,
    LocalTime allocationArrivalTime,
    LocalTime allocationDepartureTime,
    List<String> pnrs,
    String seatNumber,
    BigDecimal fare,
    String status
) {
}
