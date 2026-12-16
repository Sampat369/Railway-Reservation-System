package com.railway.dto;

import java.util.List;

public record TicketSummaryDto(
    Long ticketId,
    Long bookingId,
    String trainName,
    String seatNumber,
    String status,
    List<String> pnrs
) {
}
