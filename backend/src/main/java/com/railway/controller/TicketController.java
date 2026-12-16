package com.railway.controller;

import com.railway.dto.SingleValueRequest;
import com.railway.dto.TicketRequest;
import com.railway.dto.TicketResponse;
import com.railway.service.TicketService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @GetMapping
    public ResponseEntity<List<TicketResponse>> getAll(
        @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(ticketService.getAllTickets(search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TicketResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ticketService.getTicketById(id));
    }

    @PostMapping
    public ResponseEntity<TicketResponse> create(@Valid @RequestBody TicketRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ticketService.createTicket(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TicketResponse> update(
        @PathVariable Long id,
        @Valid @RequestBody TicketRequest request
    ) {
        return ResponseEntity.ok(ticketService.updateTicket(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        ticketService.deleteTicket(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/pnrs")
    public ResponseEntity<TicketResponse> addPnr(
        @PathVariable Long id,
        @Valid @RequestBody SingleValueRequest request
    ) {
        return ResponseEntity.ok(ticketService.addPnr(id, request.value()));
    }

    @DeleteMapping("/{id}/pnrs/{pnr}")
    public ResponseEntity<TicketResponse> removePnr(
        @PathVariable Long id,
        @PathVariable String pnr
    ) {
        return ResponseEntity.ok(ticketService.removePnr(id, pnr));
    }
}
