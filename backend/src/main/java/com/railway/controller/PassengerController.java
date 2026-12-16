package com.railway.controller;

import com.railway.dto.PassengerRequest;
import com.railway.dto.PassengerResponse;
import com.railway.dto.SingleValueRequest;
import com.railway.service.PassengerService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/passengers")
public class PassengerController {

    private final PassengerService passengerService;

    public PassengerController(PassengerService passengerService) {
        this.passengerService = passengerService;
    }

    @GetMapping
    public ResponseEntity<List<PassengerResponse>> getAll(
        @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(passengerService.getAllPassengers(search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PassengerResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(passengerService.getPassengerById(id));
    }

    @PostMapping
    public ResponseEntity<PassengerResponse> create(@Valid @RequestBody PassengerRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(passengerService.createPassenger(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PassengerResponse> update(
        @PathVariable Long id,
        @Valid @RequestBody PassengerRequest request
    ) {
        return ResponseEntity.ok(passengerService.updatePassenger(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        passengerService.deletePassenger(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/phones")
    public ResponseEntity<PassengerResponse> addPhone(
        @PathVariable Long id,
        @Valid @RequestBody SingleValueRequest request
    ) {
        return ResponseEntity.ok(passengerService.addPhone(id, request.value()));
    }

    @DeleteMapping("/{id}/phones/{phone}")
    public ResponseEntity<PassengerResponse> removePhone(
        @PathVariable Long id,
        @PathVariable String phone
    ) {
        return ResponseEntity.ok(passengerService.removePhone(id, phone));
    }

    @PostMapping("/{id}/languages")
    public ResponseEntity<PassengerResponse> addLanguage(
        @PathVariable Long id,
        @Valid @RequestBody SingleValueRequest request
    ) {
        return ResponseEntity.ok(passengerService.addLanguage(id, request.value()));
    }

    @DeleteMapping("/{id}/languages/{language}")
    public ResponseEntity<PassengerResponse> removeLanguage(
        @PathVariable Long id,
        @PathVariable String language
    ) {
        return ResponseEntity.ok(passengerService.removeLanguage(id, language));
    }
}
