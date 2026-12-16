package com.railway.service;

import com.railway.dto.StationRequest;
import com.railway.dto.StationResponse;
import com.railway.entity.Station;
import com.railway.entity.Train;
import com.railway.exception.BadRequestException;
import com.railway.exception.ConflictException;
import com.railway.exception.ResourceNotFoundException;
import com.railway.repository.PlatformAllocationRepository;
import com.railway.repository.StationRepository;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StationService {

    private final StationRepository stationRepository;
    private final PlatformAllocationRepository allocationRepository;

    public StationService(
        StationRepository stationRepository,
        PlatformAllocationRepository allocationRepository
    ) {
        this.stationRepository = stationRepository;
        this.allocationRepository = allocationRepository;
    }

    @Transactional(readOnly = true)
    public List<StationResponse> getAllStations(String search) {
        List<Station> stations = (search == null || search.isBlank())
            ? stationRepository.findAllWithDetails()
            : stationRepository.searchStations(search.trim());
        return stations.stream()
            .map(s -> EntityMapper.toStationResponse(s, allocationRepository.countByStationStationId(s.getStationId())))
            .toList();
    }

    @Transactional(readOnly = true)
    public StationResponse getStationById(Long id) {
        Station station = stationRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Station not found with ID: " + id));
        return EntityMapper.toStationResponse(station, allocationRepository.countByStationStationId(id));
    }

    @Transactional
    public StationResponse createStation(StationRequest request) {
        String name = request.stationName().trim();
        String city = request.city().trim();
        if (stationRepository.existsByStationNameIgnoreCaseAndCityIgnoreCase(name, city)) {
            throw new ConflictException("Station '" + name + "' in city '" + city + "' already exists.");
        }

        Station station = new Station();
        applyRequest(station, request);
        Station saved = stationRepository.save(station);
        return EntityMapper.toStationResponse(saved, 0L);
    }

    @Transactional
    public StationResponse updateStation(Long id, StationRequest request) {
        Station station = stationRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Station not found with ID: " + id));

        String name = request.stationName().trim();
        String city = request.city().trim();
        if (stationRepository.existsByStationNameIgnoreCaseAndCityIgnoreCaseAndStationIdNot(name, city, id)) {
            throw new ConflictException("Another station named '" + name + "' already exists in '" + city + "'.");
        }

        applyRequest(station, request);
        Station saved = stationRepository.save(station);
        return EntityMapper.toStationResponse(saved, allocationRepository.countByStationStationId(id));
    }

    @Transactional
    public void deleteStation(Long id) {
        Station station = stationRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Station not found with ID: " + id));
        long allocationCount = allocationRepository.countByStationStationId(id);
        if (allocationCount > 0) {
            throw new ConflictException(
                "Cannot delete station #" + id + " because " + allocationCount + " platform allocation(s) reference it."
            );
        }
        // Remove M:N links from owning Train side before deleting Station
        for (Train train : List.copyOf(station.getTrains())) {
            train.getStations().remove(station);
        }
        station.getTrains().clear();
        stationRepository.delete(station);
    }

    @Transactional
    public StationResponse addFacility(Long id, String facility) {
        Station station = stationRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Station not found with ID: " + id));
        String cleaned = facility.trim();
        if (cleaned.isEmpty()) {
            throw new BadRequestException("Facility name cannot be blank.");
        }
        station.getFacilities().add(cleaned);
        Station saved = stationRepository.save(station);
        return EntityMapper.toStationResponse(saved, allocationRepository.countByStationStationId(id));
    }

    @Transactional
    public StationResponse removeFacility(Long id, String facility) {
        Station station = stationRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Station not found with ID: " + id));
        if (!station.getFacilities().remove(facility.trim())) {
            throw new ResourceNotFoundException("Facility '" + facility + "' not found on station #" + id);
        }
        Station saved = stationRepository.save(station);
        return EntityMapper.toStationResponse(saved, allocationRepository.countByStationStationId(id));
    }

    private void applyRequest(Station station, StationRequest request) {
        // Station_Location and Station_Name remain strictly independent attributes
        station.setStationLocation(request.stationLocation().trim());
        station.setStationName(request.stationName().trim());
        station.setCity(request.city().trim());
        station.setState(request.state().trim());

        Set<String> facilities = EntityMapper.normalizeValues(request.facilities(), null);
        station.getFacilities().clear();
        station.getFacilities().addAll(facilities);
    }
}
