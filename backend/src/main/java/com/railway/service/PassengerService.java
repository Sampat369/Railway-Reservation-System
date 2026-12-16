package com.railway.service;

import com.railway.dto.AddressDto;
import com.railway.dto.PassengerRequest;
import com.railway.dto.PassengerResponse;
import com.railway.entity.Address;
import com.railway.entity.Passenger;
import com.railway.exception.BadRequestException;
import com.railway.exception.ConflictException;
import com.railway.exception.ResourceNotFoundException;
import com.railway.repository.BookingRepository;
import com.railway.repository.PassengerRepository;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PassengerService {

    private final PassengerRepository passengerRepository;
    private final BookingRepository bookingRepository;

    public PassengerService(PassengerRepository passengerRepository, BookingRepository bookingRepository) {
        this.passengerRepository = passengerRepository;
        this.bookingRepository = bookingRepository;
    }

    @Transactional(readOnly = true)
    public List<PassengerResponse> getAllPassengers(String search) {
        List<Passenger> passengers = (search == null || search.isBlank())
            ? passengerRepository.findAllWithDetails()
            : passengerRepository.searchPassengers(search.trim());

        return passengers.stream()
            .map(p -> EntityMapper.toPassengerResponse(p, bookingRepository.countByPassengerPassengerId(p.getPassengerId())))
            .toList();
    }

    @Transactional(readOnly = true)
    public PassengerResponse getPassengerById(Long id) {
        Passenger passenger = passengerRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Passenger not found with ID: " + id));
        return EntityMapper.toPassengerResponse(passenger, bookingRepository.countByPassengerPassengerId(id));
    }

    @Transactional
    public PassengerResponse createPassenger(PassengerRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (passengerRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("A passenger with email '" + normalizedEmail + "' already exists.");
        }

        Passenger passenger = new Passenger();
        applyRequest(passenger, request, normalizedEmail);
        Passenger saved = passengerRepository.save(passenger);
        return EntityMapper.toPassengerResponse(saved, 0L);
    }

    @Transactional
    public PassengerResponse updatePassenger(Long id, PassengerRequest request) {
        Passenger passenger = passengerRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Passenger not found with ID: " + id));

        String normalizedEmail = request.email().trim().toLowerCase();
        if (passengerRepository.existsByEmailIgnoreCaseAndPassengerIdNot(normalizedEmail, id)) {
            throw new ConflictException("Another passenger already uses email '" + normalizedEmail + "'.");
        }

        applyRequest(passenger, request, normalizedEmail);
        Passenger saved = passengerRepository.save(passenger);
        return EntityMapper.toPassengerResponse(saved, bookingRepository.countByPassengerPassengerId(id));
    }

    @Transactional
    public void deletePassenger(Long id) {
        Passenger passenger = passengerRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Passenger not found with ID: " + id));
        long bookingCount = bookingRepository.countByPassengerPassengerId(id);
        if (bookingCount > 0) {
            throw new ConflictException(
                "Cannot delete passenger #" + id + " because " + bookingCount + " booking(s) reference this passenger."
            );
        }
        passengerRepository.delete(passenger);
    }

    @Transactional
    public PassengerResponse addPhone(Long id, String phone) {
        Passenger passenger = passengerRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Passenger not found with ID: " + id));
        String cleaned = phone.trim();
        if (cleaned.isEmpty()) {
            throw new BadRequestException("Phone number cannot be blank.");
        }
        passenger.getPhones().add(cleaned);
        Passenger saved = passengerRepository.save(passenger);
        return EntityMapper.toPassengerResponse(saved, bookingRepository.countByPassengerPassengerId(id));
    }

    @Transactional
    public PassengerResponse removePhone(Long id, String phone) {
        Passenger passenger = passengerRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Passenger not found with ID: " + id));
        if (passenger.getPhones().size() <= 1 && passenger.getPhones().contains(phone.trim())) {
            throw new BadRequestException("Passenger must keep at least one phone number.");
        }
        if (!passenger.getPhones().remove(phone.trim())) {
            throw new ResourceNotFoundException("Phone number '" + phone + "' not found for passenger #" + id);
        }
        Passenger saved = passengerRepository.save(passenger);
        return EntityMapper.toPassengerResponse(saved, bookingRepository.countByPassengerPassengerId(id));
    }

    @Transactional
    public PassengerResponse addLanguage(Long id, String language) {
        Passenger passenger = passengerRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Passenger not found with ID: " + id));
        String cleaned = language.trim();
        if (cleaned.isEmpty()) {
            throw new BadRequestException("Language cannot be blank.");
        }
        passenger.getLanguages().add(cleaned);
        Passenger saved = passengerRepository.save(passenger);
        return EntityMapper.toPassengerResponse(saved, bookingRepository.countByPassengerPassengerId(id));
    }

    @Transactional
    public PassengerResponse removeLanguage(Long id, String language) {
        Passenger passenger = passengerRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Passenger not found with ID: " + id));
        if (passenger.getLanguages().size() <= 1 && passenger.getLanguages().contains(language.trim())) {
            throw new BadRequestException("Passenger must keep at least one language.");
        }
        if (!passenger.getLanguages().remove(language.trim())) {
            throw new ResourceNotFoundException("Language '" + language + "' not found for passenger #" + id);
        }
        Passenger saved = passengerRepository.save(passenger);
        return EntityMapper.toPassengerResponse(saved, bookingRepository.countByPassengerPassengerId(id));
    }

    private void applyRequest(Passenger passenger, PassengerRequest request, String normalizedEmail) {
        passenger.setFirstName(request.firstName().trim());
        passenger.setMiddleName(EntityMapper.trimToNull(request.middleName()));
        passenger.setLastName(request.lastName().trim());
        passenger.setDateOfBirth(request.dateOfBirth());
        passenger.setGender(request.gender().trim());
        passenger.setEmail(normalizedEmail);

        AddressDto addrDto = request.address();
        Address address = passenger.getAddress() != null ? passenger.getAddress() : new Address();
        address.setHouseNumber(addrDto.houseNumber().trim());
        address.setStreet(addrDto.street().trim());
        address.setCity(addrDto.city().trim());
        address.setState(addrDto.state().trim());
        address.setPinCode(addrDto.pinCode().trim());
        passenger.setAddress(address);

        Set<String> phones = EntityMapper.normalizeValues(request.phones(), "Phone numbers");
        Set<String> languages = EntityMapper.normalizeValues(request.languages(), "Languages");
        passenger.getPhones().clear();
        passenger.getPhones().addAll(phones);
        passenger.getLanguages().clear();
        passenger.getLanguages().addAll(languages);
    }
}
