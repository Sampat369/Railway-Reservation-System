package com.railway.controller;

import com.railway.dto.SingleValueRequest;
import com.railway.dto.StationRequest;
import com.railway.dto.StationResponse;
import com.railway.service.StationService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/stations")
public class StationController {

    private final StationService stationService;

    public StationController(StationService stationService) {
        this.stationService = stationService;
    }

    @GetMapping
    public ResponseEntity<List<StationResponse>> getAll(
        @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(stationService.getAllStations(search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<StationResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(stationService.getStationById(id));
    }

    @PostMapping
    public ResponseEntity<StationResponse> create(@Valid @RequestBody StationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(stationService.createStation(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<StationResponse> update(
        @PathVariable Long id,
        @Valid @RequestBody StationRequest request
    ) {
        return ResponseEntity.ok(stationService.updateStation(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        stationService.deleteStation(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/facilities")
    public ResponseEntity<StationResponse> addFacility(
        @PathVariable Long id,
        @Valid @RequestBody SingleValueRequest request
    ) {
        return ResponseEntity.ok(stationService.addFacility(id, request.value()));
    }

    @DeleteMapping("/{id}/facilities/{facility}")
    public ResponseEntity<StationResponse> removeFacility(
        @PathVariable Long id,
        @PathVariable String facility
    ) {
        return ResponseEntity.ok(stationService.removeFacility(id, facility));
    }
}
