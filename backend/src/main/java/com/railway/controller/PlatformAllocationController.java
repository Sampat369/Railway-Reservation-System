package com.railway.controller;

import com.railway.dto.PlatformAllocationRequest;
import com.railway.dto.PlatformAllocationResponse;
import com.railway.service.PlatformAllocationService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/platform-allocations")
public class PlatformAllocationController {

    private final PlatformAllocationService allocationService;

    public PlatformAllocationController(PlatformAllocationService allocationService) {
        this.allocationService = allocationService;
    }

    @GetMapping
    public ResponseEntity<List<PlatformAllocationResponse>> getAll(
        @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(allocationService.getAllAllocations(search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PlatformAllocationResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(allocationService.getAllocationById(id));
    }

    @PostMapping
    public ResponseEntity<PlatformAllocationResponse> create(
        @Valid @RequestBody PlatformAllocationRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(allocationService.createAllocation(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PlatformAllocationResponse> update(
        @PathVariable Long id,
        @Valid @RequestBody PlatformAllocationRequest request
    ) {
        return ResponseEntity.ok(allocationService.updateAllocation(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        allocationService.deleteAllocation(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/tickets/{ticketId}")
    public ResponseEntity<PlatformAllocationResponse> associateTicket(
        @PathVariable Long id,
        @PathVariable Long ticketId
    ) {
        return ResponseEntity.ok(allocationService.associateTicket(id, ticketId));
    }

    @DeleteMapping("/{id}/tickets/{ticketId}")
    public ResponseEntity<PlatformAllocationResponse> dissociateTicket(
        @PathVariable Long id,
        @PathVariable Long ticketId
    ) {
        return ResponseEntity.ok(allocationService.dissociateTicket(id, ticketId));
    }
}
