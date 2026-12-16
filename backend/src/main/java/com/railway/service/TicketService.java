package com.railway.service;

import com.railway.dto.TicketRequest;
import com.railway.dto.TicketResponse;
import com.railway.entity.Booking;
import com.railway.entity.PlatformAllocation;
import com.railway.entity.Ticket;
import com.railway.entity.Train;
import com.railway.exception.BadRequestException;
import com.railway.exception.ConflictException;
import com.railway.exception.ResourceNotFoundException;
import com.railway.repository.BookingRepository;
import com.railway.repository.PlatformAllocationRepository;
import com.railway.repository.TicketRepository;
import com.railway.repository.TrainRepository;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final BookingRepository bookingRepository;
    private final TrainRepository trainRepository;
    private final PlatformAllocationRepository allocationRepository;

    public TicketService(
        TicketRepository ticketRepository,
        BookingRepository bookingRepository,
        TrainRepository trainRepository,
        PlatformAllocationRepository allocationRepository
    ) {
        this.ticketRepository = ticketRepository;
        this.bookingRepository = bookingRepository;
        this.trainRepository = trainRepository;
        this.allocationRepository = allocationRepository;
    }

    @Transactional(readOnly = true)
    public List<TicketResponse> getAllTickets(String search) {
        List<Ticket> tickets = (search == null || search.isBlank())
            ? ticketRepository.findAllWithDetails()
            : ticketRepository.searchTickets(search.trim());
        return tickets.stream().map(EntityMapper::toTicketResponse).toList();
    }

    @Transactional(readOnly = true)
    public TicketResponse getTicketById(Long id) {
        Ticket ticket = ticketRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with ID: " + id));
        return EntityMapper.toTicketResponse(ticket);
    }

    @Transactional
    public TicketResponse createTicket(TicketRequest request) {
        Ticket ticket = new Ticket();
        applyRequest(ticket, request, null);
        Ticket saved = ticketRepository.save(ticket);
        return EntityMapper.toTicketResponse(saved);
    }

    @Transactional
    public TicketResponse updateTicket(Long id, TicketRequest request) {
        Ticket ticket = ticketRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with ID: " + id));
        applyRequest(ticket, request, id);
        Ticket saved = ticketRepository.save(ticket);
        return EntityMapper.toTicketResponse(saved);
    }

    @Transactional
    public void deleteTicket(Long id) {
        Ticket ticket = ticketRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with ID: " + id));
        ticketRepository.delete(ticket);
    }

    @Transactional
    public TicketResponse addPnr(Long id, String pnr) {
        Ticket ticket = ticketRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with ID: " + id));
        String normalized = pnr.trim().toUpperCase();
        if (normalized.isEmpty()) {
            throw new BadRequestException("PNR value cannot be blank.");
        }
        if (ticketRepository.countPnrConflicts(normalized, id) > 0) {
            throw new ConflictException("PNR '" + normalized + "' is already assigned to another ticket.");
        }
        ticket.addPnrValue(normalized);
        Ticket saved = ticketRepository.save(ticket);
        return EntityMapper.toTicketResponse(saved);
    }

    @Transactional
    public TicketResponse removePnr(Long id, String pnr) {
        Ticket ticket = ticketRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with ID: " + id));
        String target = pnr.trim();
        if (ticket.getPnrEntries().size() <= 1
            && ticket.getPnrEntries().stream().anyMatch(p -> p.getPnrNumber().equalsIgnoreCase(target))) {
            throw new BadRequestException("Ticket must keep at least one PNR value.");
        }
        boolean removed = ticket.getPnrEntries().removeIf(p -> p.getPnrNumber().equalsIgnoreCase(target));
        if (!removed) {
            throw new ResourceNotFoundException("PNR '" + pnr + "' not found on ticket #" + id);
        }
        Ticket saved = ticketRepository.save(ticket);
        return EntityMapper.toTicketResponse(saved);
    }

    private void applyRequest(Ticket ticket, TicketRequest request, Long excludeTicketId) {
        Booking booking = bookingRepository.findByIdWithDetails(request.bookingId())
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + request.bookingId()));
        Train train = trainRepository.findById(request.trainId())
            .orElseThrow(() -> new ResourceNotFoundException("Train not found with ID: " + request.trainId()));

        PlatformAllocation allocation = null;
        if (request.allocationId() != null) {
            allocation = allocationRepository.findByIdWithDetails(request.allocationId())
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Platform allocation not found with ID: " + request.allocationId()
                ));
        }

        Set<String> normalizedPnrs = new LinkedHashSet<>();
        for (String rawPnr : request.pnrs()) {
            if (rawPnr != null && !rawPnr.trim().isEmpty()) {
                normalizedPnrs.add(rawPnr.trim().toUpperCase());
            }
        }
        if (normalizedPnrs.isEmpty()) {
            throw new BadRequestException("At least one PNR value is required.");
        }
        for (String pnr : normalizedPnrs) {
            if (ticketRepository.countPnrConflicts(pnr, excludeTicketId) > 0) {
                throw new ConflictException("PNR '" + pnr + "' is already assigned to another ticket.");
            }
        }

        ticket.setBooking(booking);
        ticket.setTrain(train);
        ticket.setPlatformAllocation(allocation);
        ticket.replacePnrs(normalizedPnrs);
        ticket.setSeatNumber(request.seatNumber().trim().toUpperCase());
        ticket.setFare(request.fare());
        ticket.setStatus(request.status().trim().toUpperCase());
    }
}
