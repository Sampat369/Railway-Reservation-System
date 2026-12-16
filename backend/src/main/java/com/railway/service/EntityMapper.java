package com.railway.service;

import com.railway.dto.*;
import com.railway.entity.*;
import com.railway.exception.BadRequestException;
import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

final class EntityMapper {

    private EntityMapper() {
    }

    static Set<String> normalizeValues(Collection<String> values, String fieldLabel) {
        Set<String> result = new LinkedHashSet<>();
        if (values == null) {
            return result;
        }
        for (String raw : values) {
            if (raw != null && !raw.trim().isEmpty()) {
                result.add(raw.trim());
            }
        }
        if (result.isEmpty() && fieldLabel != null) {
            throw new BadRequestException(fieldLabel + " cannot be empty.");
        }
        return result;
    }

    static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    static PassengerResponse toPassengerResponse(Passenger p, long bookingCount) {
        Address addr = p.getAddress();
        AddressDto addressDto = addr == null ? null : new AddressDto(
            addr.getHouseNumber(),
            addr.getStreet(),
            addr.getCity(),
            addr.getState(),
            addr.getPinCode()
        );
        return new PassengerResponse(
            p.getPassengerId(),
            p.getFirstName(),
            p.getMiddleName(),
            p.getLastName(),
            p.getFullName(),
            p.getDateOfBirth(),
            p.getCalculatedAge(),
            p.getGender(),
            p.getEmail(),
            addressDto,
            List.copyOf(p.getPhones()),
            List.copyOf(p.getLanguages()),
            bookingCount
        );
    }

    static BookingResponse toBookingResponse(Booking b) {
        Passenger p = b.getPassenger();
        return new BookingResponse(
            b.getBookingId(),
            p.getPassengerId(),
            p.getFullName(),
            p.getEmail(),
            b.getBookingDate(),
            b.getJourneyDate(),
            b.getJourneyDuration(),
            b.getJourneyDurationMinutes(),
            b.getBookingClass(),
            b.getTotalAmount(),
            b.getStatus(),
            b.getTickets() != null ? b.getTickets().size() : 0
        );
    }

    static StationSummaryDto toStationSummary(Station s) {
        return new StationSummaryDto(
            s.getStationId(),
            s.getStationName(),
            s.getStationLocation(),
            s.getCity(),
            s.getState()
        );
    }

    static TrainSummaryDto toTrainSummary(Train t) {
        return new TrainSummaryDto(
            t.getTrainId(),
            t.getTrainName(),
            t.getTrainType(),
            t.getTotalCoaches()
        );
    }

    static TrainResponse toTrainResponse(Train t, long ticketCount) {
        List<StationSummaryDto> stationList = t.getStations().stream()
            .map(EntityMapper::toStationSummary)
            .toList();
        return new TrainResponse(
            t.getTrainId(),
            t.getTrainName(),
            t.getTrainType(),
            t.getTotalCoaches(),
            stationList,
            ticketCount
        );
    }

    static StationResponse toStationResponse(Station s, long allocationCount) {
        List<TrainSummaryDto> trainList = s.getTrains().stream()
            .map(EntityMapper::toTrainSummary)
            .toList();
        return new StationResponse(
            s.getStationId(),
            s.getStationLocation(),
            s.getStationName(),
            s.getCity(),
            s.getState(),
            List.copyOf(s.getFacilities()),
            trainList,
            allocationCount
        );
    }

    static TicketResponse toTicketResponse(Ticket t) {
        PlatformAllocation pa = t.getPlatformAllocation();
        return new TicketResponse(
            t.getTicketId(),
            t.getBooking().getBookingId(),
            t.getBooking().getStatus(),
            t.getBooking().getPassenger().getFullName(),
            t.getTrain().getTrainId(),
            t.getTrain().getTrainName(),
            t.getTrain().getTrainType(),
            pa != null ? pa.getAllocationId() : null,
            pa != null ? pa.getStation().getStationName() : null,
            pa != null ? pa.getAllocatedDate() : null,
            pa != null ? pa.getArrivalTime() : null,
            pa != null ? pa.getDepartureTime() : null,
            List.copyOf(t.getPnrs()),
            t.getSeatNumber(),
            t.getFare(),
            t.getStatus()
        );
    }

    static PlatformAllocationResponse toAllocationResponse(PlatformAllocation pa) {
        List<TicketSummaryDto> ticketSummaries = pa.getTickets().stream()
            .map(t -> new TicketSummaryDto(
                t.getTicketId(),
                t.getBooking().getBookingId(),
                t.getTrain().getTrainName(),
                t.getSeatNumber(),
                t.getStatus(),
                List.copyOf(t.getPnrs())
            ))
            .toList();
        return new PlatformAllocationResponse(
            pa.getAllocationId(),
            pa.getStation().getStationId(),
            pa.getStation().getStationName(),
            pa.getStation().getCity(),
            pa.getArrivalTime(),
            pa.getDepartureTime(),
            pa.getAllocatedDate(),
            ticketSummaries
        );
    }
}
