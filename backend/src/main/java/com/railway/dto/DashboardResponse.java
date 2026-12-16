package com.railway.dto;

import java.util.List;

public record DashboardResponse(
    long totalPassengers,
    long totalBookings,
    long totalTrains,
    long totalTickets,
    long totalStations,
    long totalPlatformAllocations,
    List<BookingResponse> recentBookings,
    List<StatusCountDto> bookingStatusSummary,
    List<StatusCountDto> ticketStatusSummary
) {
    public record StatusCountDto(String status, long count) {
    }
}
