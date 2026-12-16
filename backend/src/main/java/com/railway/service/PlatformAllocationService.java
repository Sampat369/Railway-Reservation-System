package com.railway.service;

import com.railway.dto.PlatformAllocationRequest;
import com.railway.dto.PlatformAllocationResponse;
import com.railway.entity.PlatformAllocation;
import com.railway.entity.Station;
import com.railway.entity.Ticket;
import com.railway.exception.ResourceNotFoundException;
import com.railway.repository.PlatformAllocationRepository;
import com.railway.repository.StationRepository;
import com.railway.repository.TicketRepository;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PlatformAllocationService {

    private final PlatformAllocationRepository allocationRepository;
    private final StationRepository stationRepository;
    private final TicketRepository ticketRepository;

    public PlatformAllocationService(
        PlatformAllocationRepository allocationRepository,
        StationRepository stationRepository,
        TicketRepository ticketRepository
    ) {
        this.allocationRepository = allocationRepository;
        this.stationRepository = stationRepository;
        this.ticketRepository = ticketRepository;
    }

    @Transactional(readOnly = true)
    public List<PlatformAllocationResponse> getAllAllocations(String search) {
        List<PlatformAllocation> allocations = (search == null || search.isBlank())
            ? allocationRepository.findAllWithDetails()
            : allocationRepository.searchAllocations(search.trim());
        return allocations.stream().map(EntityMapper::toAllocationResponse).toList();
    }

    @Transactional(readOnly = true)
    public PlatformAllocationResponse getAllocationById(Long id) {
        PlatformAllocation allocation = allocationRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Platform allocation not found with ID: " + id));
        return EntityMapper.toAllocationResponse(allocation);
    }

    @Transactional
    public PlatformAllocationResponse createAllocation(PlatformAllocationRequest request) {
        Station station = stationRepository.findById(request.stationId())
            .orElseThrow(() -> new ResourceNotFoundException("Station not found with ID: " + request.stationId()));

        PlatformAllocation allocation = new PlatformAllocation();
        allocation.setStation(station);
        allocation.setArrivalTime(request.arrivalTime());
        allocation.setDepartureTime(request.departureTime());
        allocation.setAllocatedDate(request.allocatedDate());

        PlatformAllocation saved = allocationRepository.save(allocation);
        syncTickets(saved, request.ticketIds());

        PlatformAllocation reloaded = allocationRepository.findByIdWithDetails(saved.getAllocationId())
            .orElse(saved);
        return EntityMapper.toAllocationResponse(reloaded);
    }

    @Transactional
    public PlatformAllocationResponse updateAllocation(Long id, PlatformAllocationRequest request) {
        PlatformAllocation allocation = allocationRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Platform allocation not found with ID: " + id));
        Station station = stationRepository.findById(request.stationId())
            .orElseThrow(() -> new ResourceNotFoundException("Station not found with ID: " + request.stationId()));

        allocation.setStation(station);
        allocation.setArrivalTime(request.arrivalTime());
        allocation.setDepartureTime(request.departureTime());
        allocation.setAllocatedDate(request.allocatedDate());

        allocationRepository.save(allocation);
        if (request.ticketIds() != null) {
            syncTickets(allocation, request.ticketIds());
        }

        PlatformAllocation reloaded = allocationRepository.findByIdWithDetails(id).orElse(allocation);
        return EntityMapper.toAllocationResponse(reloaded);
    }

    @Transactional
    public void deleteAllocation(Long id) {
        PlatformAllocation allocation = allocationRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Platform allocation not found with ID: " + id));
        // Dissociate tickets cleanly since allocation_id on ticket is nullable
        for (Ticket ticket : List.copyOf(allocation.getTickets())) {
            ticket.setPlatformAllocation(null);
            ticketRepository.save(ticket);
        }
        allocation.getTickets().clear();
        allocationRepository.delete(allocation);
    }

    @Transactional
    public PlatformAllocationResponse associateTicket(Long allocationId, Long ticketId) {
        PlatformAllocation allocation = allocationRepository.findByIdWithDetails(allocationId)
            .orElseThrow(() -> new ResourceNotFoundException("Platform allocation not found with ID: " + allocationId));
        Ticket ticket = ticketRepository.findByIdWithDetails(ticketId)
            .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with ID: " + ticketId));

        ticket.setPlatformAllocation(allocation);
        allocation.getTickets().add(ticket);
        ticketRepository.save(ticket);

        return EntityMapper.toAllocationResponse(allocation);
    }

    @Transactional
    public PlatformAllocationResponse dissociateTicket(Long allocationId, Long ticketId) {
        PlatformAllocation allocation = allocationRepository.findByIdWithDetails(allocationId)
            .orElseThrow(() -> new ResourceNotFoundException("Platform allocation not found with ID: " + allocationId));
        Ticket ticket = ticketRepository.findByIdWithDetails(ticketId)
            .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with ID: " + ticketId));

        if (ticket.getPlatformAllocation() == null
            || !ticket.getPlatformAllocation().getAllocationId().equals(allocationId)) {
            throw new ResourceNotFoundException(
                "Ticket #" + ticketId + " is not associated with platform allocation #" + allocationId
            );
        }
        ticket.setPlatformAllocation(null);
        allocation.getTickets().remove(ticket);
        ticketRepository.save(ticket);

        return EntityMapper.toAllocationResponse(allocation);
    }

    private void syncTickets(PlatformAllocation allocation, Set<Long> targetTicketIds) {
        if (targetTicketIds == null) {
            return;
        }
        Set<Long> desiredIds = new LinkedHashSet<>(targetTicketIds);

        for (Ticket existing : List.copyOf(allocation.getTickets())) {
            if (!desiredIds.contains(existing.getTicketId())) {
                existing.setPlatformAllocation(null);
                ticketRepository.save(existing);
                allocation.getTickets().remove(existing);
            }
        }

        for (Long ticketId : desiredIds) {
            Ticket ticket = ticketRepository.findByIdWithDetails(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with ID: " + ticketId));
            ticket.setPlatformAllocation(allocation);
            ticketRepository.save(ticket);
            allocation.getTickets().add(ticket);
        }
    }
}
