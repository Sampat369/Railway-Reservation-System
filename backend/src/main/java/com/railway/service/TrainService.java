package com.railway.service;

import com.railway.dto.TrainRequest;
import com.railway.dto.TrainResponse;
import com.railway.entity.Station;
import com.railway.entity.Train;
import com.railway.exception.ConflictException;
import com.railway.exception.ResourceNotFoundException;
import com.railway.repository.StationRepository;
import com.railway.repository.TicketRepository;
import com.railway.repository.TrainRepository;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TrainService {

    private final TrainRepository trainRepository;
    private final StationRepository stationRepository;
    private final TicketRepository ticketRepository;

    public TrainService(
        TrainRepository trainRepository,
        StationRepository stationRepository,
        TicketRepository ticketRepository
    ) {
        this.trainRepository = trainRepository;
        this.stationRepository = stationRepository;
        this.ticketRepository = ticketRepository;
    }

    @Transactional(readOnly = true)
    public List<TrainResponse> getAllTrains(String search) {
        List<Train> trains = (search == null || search.isBlank())
            ? trainRepository.findAllWithStations()
            : trainRepository.searchTrains(search.trim());
        return trains.stream()
            .map(t -> EntityMapper.toTrainResponse(t, ticketRepository.countByTrainTrainId(t.getTrainId())))
            .toList();
    }

    @Transactional(readOnly = true)
    public TrainResponse getTrainById(Long id) {
        Train train = trainRepository.findByIdWithStations(id)
            .orElseThrow(() -> new ResourceNotFoundException("Train not found with ID: " + id));
        return EntityMapper.toTrainResponse(train, ticketRepository.countByTrainTrainId(id));
    }

    @Transactional
    public TrainResponse createTrain(TrainRequest request) {
        Train train = new Train();
        applyRequest(train, request);
        Train saved = trainRepository.save(train);
        return EntityMapper.toTrainResponse(saved, 0L);
    }

    @Transactional
    public TrainResponse updateTrain(Long id, TrainRequest request) {
        Train train = trainRepository.findByIdWithStations(id)
            .orElseThrow(() -> new ResourceNotFoundException("Train not found with ID: " + id));
        applyRequest(train, request);
        Train saved = trainRepository.save(train);
        return EntityMapper.toTrainResponse(saved, ticketRepository.countByTrainTrainId(id));
    }

    @Transactional
    public void deleteTrain(Long id) {
        Train train = trainRepository.findByIdWithStations(id)
            .orElseThrow(() -> new ResourceNotFoundException("Train not found with ID: " + id));
        long ticketCount = ticketRepository.countByTrainTrainId(id);
        if (ticketCount > 0) {
            throw new ConflictException(
                "Cannot delete train #" + id + " because " + ticketCount + " ticket(s) are assigned to it."
            );
        }
        train.getStations().clear();
        trainRepository.delete(train);
    }

    @Transactional
    public TrainResponse assignStation(Long trainId, Long stationId) {
        Train train = trainRepository.findByIdWithStations(trainId)
            .orElseThrow(() -> new ResourceNotFoundException("Train not found with ID: " + trainId));
        Station station = stationRepository.findById(stationId)
            .orElseThrow(() -> new ResourceNotFoundException("Station not found with ID: " + stationId));
        train.getStations().add(station);
        Train saved = trainRepository.save(train);
        return EntityMapper.toTrainResponse(saved, ticketRepository.countByTrainTrainId(trainId));
    }

    @Transactional
    public TrainResponse removeStation(Long trainId, Long stationId) {
        Train train = trainRepository.findByIdWithStations(trainId)
            .orElseThrow(() -> new ResourceNotFoundException("Train not found with ID: " + trainId));
        boolean removed = train.getStations().removeIf(s -> s.getStationId().equals(stationId));
        if (!removed) {
            throw new ResourceNotFoundException("Station #" + stationId + " is not assigned to train #" + trainId);
        }
        Train saved = trainRepository.save(train);
        return EntityMapper.toTrainResponse(saved, ticketRepository.countByTrainTrainId(trainId));
    }

    private void applyRequest(Train train, TrainRequest request) {
        train.setTrainName(request.trainName().trim());
        train.setTrainType(request.trainType().trim());
        train.setTotalCoaches(request.totalCoaches());

        if (request.stationIds() != null) {
            Set<Station> stations = new LinkedHashSet<>();
            for (Long stationId : request.stationIds()) {
                Station station = stationRepository.findById(stationId)
                    .orElseThrow(() -> new ResourceNotFoundException("Station not found with ID: " + stationId));
                stations.add(station);
            }
            train.getStations().clear();
            train.getStations().addAll(stations);
        }
    }
}
