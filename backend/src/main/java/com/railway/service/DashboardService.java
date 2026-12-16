package com.railway.service;

import com.railway.dto.BookingResponse;
import com.railway.dto.DashboardResponse;
import com.railway.dto.DashboardResponse.StatusCountDto;
import com.railway.repository.BookingRepository;
import com.railway.repository.PassengerRepository;
import com.railway.repository.PlatformAllocationRepository;
import com.railway.repository.StationRepository;
import com.railway.repository.TicketRepository;
import com.railway.repository.TrainRepository;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private final PassengerRepository passengerRepository;
    private final BookingRepository bookingRepository;
    private final TrainRepository trainRepository;
    private final TicketRepository ticketRepository;
    private final StationRepository stationRepository;
    private final PlatformAllocationRepository allocationRepository;

    public DashboardService(
        PassengerRepository passengerRepository,
        BookingRepository bookingRepository,
        TrainRepository trainRepository,
        TicketRepository ticketRepository,
        StationRepository stationRepository,
        PlatformAllocationRepository allocationRepository
    ) {
        this.passengerRepository = passengerRepository;
        this.bookingRepository = bookingRepository;
        this.trainRepository = trainRepository;
        this.ticketRepository = ticketRepository;
        this.stationRepository = stationRepository;
        this.allocationRepository = allocationRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboardSummary() {
        List<BookingResponse> recentBookings = bookingRepository.findAllWithDetails().stream()
            .sorted(Comparator.comparing(com.railway.entity.Booking::getBookingDate).reversed()
                .thenComparing(com.railway.entity.Booking::getBookingId, Comparator.reverseOrder()))
            .limit(6)
            .map(EntityMapper::toBookingResponse)
            .toList();

        List<StatusCountDto> bookingStatuses = bookingRepository.countGroupedByStatus().stream()
            .map(row -> new StatusCountDto((String) row[0], (Long) row[1]))
            .sorted(Comparator.comparing(StatusCountDto::status))
            .toList();

        List<StatusCountDto> ticketStatuses = ticketRepository.countGroupedByStatus().stream()
            .map(row -> new StatusCountDto((String) row[0], (Long) row[1]))
            .sorted(Comparator.comparing(StatusCountDto::status))
            .toList();

        return new DashboardResponse(
            passengerRepository.count(),
            bookingRepository.count(),
            trainRepository.count(),
            ticketRepository.count(),
            stationRepository.count(),
            allocationRepository.count(),
            recentBookings,
            bookingStatuses,
            ticketStatuses
        );
    }
}
