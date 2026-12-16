package com.railway.controller;

import com.railway.dto.TrainRequest;
import com.railway.dto.TrainResponse;
import com.railway.service.TrainService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/trains")
public class TrainController {

    private final TrainService trainService;

    public TrainController(TrainService trainService) {
        this.trainService = trainService;
    }

    @GetMapping
    public ResponseEntity<List<TrainResponse>> getAll(
        @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(trainService.getAllTrains(search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TrainResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(trainService.getTrainById(id));
    }

    @PostMapping
    public ResponseEntity<TrainResponse> create(@Valid @RequestBody TrainRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(trainService.createTrain(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TrainResponse> update(
        @PathVariable Long id,
        @Valid @RequestBody TrainRequest request
    ) {
        return ResponseEntity.ok(trainService.updateTrain(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        trainService.deleteTrain(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/stations/{stationId}")
    public ResponseEntity<TrainResponse> assignStation(
        @PathVariable Long id,
        @PathVariable Long stationId
    ) {
        return ResponseEntity.ok(trainService.assignStation(id, stationId));
    }

    @DeleteMapping("/{id}/stations/{stationId}")
    public ResponseEntity<TrainResponse> removeStation(
        @PathVariable Long id,
        @PathVariable Long stationId
    ) {
        return ResponseEntity.ok(trainService.removeStation(id, stationId));
    }
}
