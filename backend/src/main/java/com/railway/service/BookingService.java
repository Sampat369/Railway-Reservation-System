package com.railway.service;

import com.railway.dto.BookingRequest;
import com.railway.dto.BookingResponse;
import com.railway.entity.Booking;
import com.railway.entity.Passenger;
import com.railway.exception.BadRequestException;
import com.railway.exception.ResourceNotFoundException;
import com.railway.repository.BookingRepository;
import com.railway.repository.PassengerRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final PassengerRepository passengerRepository;

    public BookingService(BookingRepository bookingRepository, PassengerRepository passengerRepository) {
        this.bookingRepository = bookingRepository;
        this.passengerRepository = passengerRepository;
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getAllBookings(String search) {
        List<Booking> bookings = (search == null || search.isBlank())
            ? bookingRepository.findAllWithDetails()
            : bookingRepository.searchBookings(search.trim());
        return bookings.stream().map(EntityMapper::toBookingResponse).toList();
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingById(Long id) {
        Booking booking = bookingRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));
        return EntityMapper.toBookingResponse(booking);
    }

    @Transactional
    public BookingResponse createBooking(BookingRequest request) {
        validateDates(request);
        Passenger passenger = passengerRepository.findById(request.passengerId())
            .orElseThrow(() -> new ResourceNotFoundException("Passenger not found with ID: " + request.passengerId()));

        Booking booking = new Booking();
        applyRequest(booking, request, passenger);
        Booking saved = bookingRepository.save(booking);
        return EntityMapper.toBookingResponse(saved);
    }

    @Transactional
    public BookingResponse updateBooking(Long id, BookingRequest request) {
        validateDates(request);
        Booking booking = bookingRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));
        Passenger passenger = passengerRepository.findById(request.passengerId())
            .orElseThrow(() -> new ResourceNotFoundException("Passenger not found with ID: " + request.passengerId()));

        applyRequest(booking, request, passenger);
        Booking saved = bookingRepository.save(booking);
        return EntityMapper.toBookingResponse(saved);
    }

    @Transactional
    public void deleteBooking(Long id) {
        Booking booking = bookingRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));
        bookingRepository.delete(booking);
    }

    private void validateDates(BookingRequest request) {
        if (request.journeyDate().isBefore(request.bookingDate())) {
            throw new BadRequestException("Journey date cannot be earlier than booking date.");
        }
    }

    private void applyRequest(Booking booking, BookingRequest request, Passenger passenger) {
        booking.setPassenger(passenger);
        booking.setBookingDate(request.bookingDate());
        booking.setJourneyDate(request.journeyDate());
        booking.setBookingClass(request.bookingClass().trim());
        booking.setTotalAmount(request.totalAmount());
        booking.setStatus(request.status().trim().toUpperCase());
    }
}
