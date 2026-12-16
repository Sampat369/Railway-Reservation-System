package com.railway.config;

import com.railway.entity.*;
import com.railway.repository.*;
import java.math.BigDecimal;
import java.sql.Connection;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import javax.sql.DataSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DatabaseInitializer.class);

    private final DataSource dataSource;
    private final PassengerRepository passengerRepository;
    private final StationRepository stationRepository;
    private final TrainRepository trainRepository;
    private final PlatformAllocationRepository allocationRepository;
    private final BookingRepository bookingRepository;
    private final TicketRepository ticketRepository;

    public DatabaseInitializer(
        DataSource dataSource,
        PassengerRepository passengerRepository,
        StationRepository stationRepository,
        TrainRepository trainRepository,
        PlatformAllocationRepository allocationRepository,
        BookingRepository bookingRepository,
        TicketRepository ticketRepository
    ) {
        this.dataSource = dataSource;
        this.passengerRepository = passengerRepository;
        this.stationRepository = stationRepository;
        this.trainRepository = trainRepository;
        this.allocationRepository = allocationRepository;
        this.bookingRepository = bookingRepository;
        this.ticketRepository = ticketRepository;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        try (Connection conn = dataSource.getConnection()) {
            log.info("Verified MySQL connection: {} (catalog={})", conn.getMetaData().getURL(), conn.getCatalog());
        }

        boolean hasAnyData = passengerRepository.count() > 0
            || stationRepository.count() > 0
            || trainRepository.count() > 0
            || bookingRepository.count() > 0;

        if (hasAnyData) {
            log.info("Existing records detected in railway_reservation_db; skipping sample data initialization.");
            return;
        }

        log.info("Empty database detected; seeding initial railway reservation sample records...");

        Station blr = createStation(
            "KSR Bengaluru City",
            "Majestic Railway Zone, Platform Complex A",
            "Bengaluru",
            "Karnataka",
            List.of("Wi-Fi", "Executive Lounge", "Escalators", "Digital Reservation Counter", "Cloak Room")
        );
        Station mas = createStation(
            "MGR Chennai Central",
            "Park Town Heritage Terminal",
            "Chennai",
            "Tamil Nadu",
            List.of("Wi-Fi", "AC Waiting Hall", "Food Plaza", "Medical Aid", "Automated Ticket Vending")
        );
        Station csmt = createStation(
            "Chhatrapati Shivaji Maharaj Terminus",
            "Fort Heritage Rail Precinct",
            "Mumbai",
            "Maharashtra",
            List.of("Wi-Fi", "Heritage Lounge", "Dormitory", "EV Shuttle Bay")
        );
        Station ndls = createStation(
            "New Delhi Railway Station",
            "Ajmeri Gate & Paharganj Concourse",
            "New Delhi",
            "Delhi",
            List.of("Wi-Fi", "Executive Lounge", "Retiring Rooms", "Escalators", "24x7 Help Desk")
        );
        stationRepository.saveAll(List.of(blr, mas, csmt, ndls));

        Train shatabdi = createTrain("Shatabdi Express 12008", "Shatabdi", 18, List.of(blr, mas));
        Train udyan = createTrain("Udyan Express 11302", "Express", 22, List.of(blr, csmt));
        Train rajdhani = createTrain("Rajdhani Express 12952", "Rajdhani", 20, List.of(csmt, ndls));
        Train karnataka = createTrain("Karnataka Express 12627", "Superfast", 24, List.of(blr, ndls));
        trainRepository.saveAll(List.of(shatabdi, udyan, rajdhani, karnataka));

        Passenger p1 = createPassenger(
            "Aarav", "S.", "Kulkarni", LocalDate.of(1996, 4, 14), "Male", "aarav.kulkarni@railmail.in",
            new Address("#42", "MG Road", "Bengaluru", "Karnataka", "560001"),
            List.of("+91-9845011223", "+91-8022334455"),
            List.of("Kannada", "English", "Hindi")
        );
        Passenger p2 = createPassenger(
            "Diya", null, "Menon", LocalDate.of(1999, 11, 8), "Female", "diya.menon@railmail.in",
            new Address("18B", "Anna Salai", "Chennai", "Tamil Nadu", "600002"),
            List.of("+91-9840099887", "+91-4428154321"),
            List.of("Tamil", "Malayalam", "English")
        );
        Passenger p3 = createPassenger(
            "Rohan", "Vikram", "Deshmukh", LocalDate.of(1988, 7, 22), "Male", "rohan.deshmukh@railmail.in",
            new Address("704", "Marine Drive", "Mumbai", "Maharashtra", "400020"),
            List.of("+91-9820144556"),
            List.of("Marathi", "Hindi", "English")
        );
        Passenger p4 = createPassenger(
            "Ananya", null, "Sharma", LocalDate.of(2001, 2, 19), "Female", "ananya.sharma@railmail.in",
            new Address("12", "Connaught Circus", "New Delhi", "Delhi", "110001"),
            List.of("+91-9811223344", "+91-9811998877"),
            List.of("Hindi", "English", "Punjabi")
        );
        passengerRepository.saveAll(List.of(p1, p2, p3, p4));

        PlatformAllocation a1 = createAllocation(blr, LocalTime.of(6, 0), LocalTime.of(6, 15), LocalDate.of(2026, 12, 20));
        PlatformAllocation a2 = createAllocation(mas, LocalTime.of(11, 0), LocalTime.of(11, 15), LocalDate.of(2026, 12, 20));
        PlatformAllocation a3 = createAllocation(blr, LocalTime.of(20, 25), LocalTime.of(20, 40), LocalDate.of(2026, 12, 22));
        PlatformAllocation a4 = createAllocation(csmt, LocalTime.of(19, 50), LocalTime.of(20, 10), LocalDate.of(2026, 12, 23));
        PlatformAllocation a5 = createAllocation(ndls, LocalTime.of(8, 30), LocalTime.of(8, 45), LocalDate.of(2026, 12, 24));
        allocationRepository.saveAll(List.of(a1, a2, a3, a4, a5));

        Booking b1 = createBooking(p1, LocalDate.of(2026, 12, 10), LocalDate.of(2026, 12, 20), "Executive Chair (EC)", new BigDecimal("2450.00"), "CONFIRMED");
        Booking b2 = createBooking(p2, LocalDate.of(2026, 12, 12), LocalDate.of(2026, 12, 22), "AC 2 Tier (2A)", new BigDecimal("3120.00"), "CONFIRMED");
        Booking b3 = createBooking(p3, LocalDate.of(2026, 12, 14), LocalDate.of(2026, 12, 23), "AC 3 Tier (3A)", new BigDecimal("1890.00"), "WAITLISTED");
        Booking b4 = createBooking(p4, LocalDate.of(2026, 12, 15), LocalDate.of(2026, 12, 25), "Sleeper (SL)", new BigDecimal("850.00"), "PENDING");
        bookingRepository.saveAll(List.of(b1, b2, b3, b4));

        Ticket t1 = createTicket(b1, shatabdi, a1, List.of("4521890123", "4521890124"), "C1-14", new BigDecimal("1225.00"), "CONFIRMED");
        Ticket t2 = createTicket(b1, shatabdi, a2, List.of("4521890999"), "C1-15", new BigDecimal("1225.00"), "CONFIRMED");
        Ticket t3 = createTicket(b2, udyan, a3, List.of("6712340011", "6712340012"), "A2-21", new BigDecimal("3120.00"), "CONFIRMED");
        Ticket t4 = createTicket(b3, rajdhani, a4, List.of("8192034451"), "B4-08", new BigDecimal("945.00"), "WAITLISTED");
        Ticket t5 = createTicket(b3, rajdhani, a5, List.of("8192034452", "8192034453"), "B4-09", new BigDecimal("945.00"), "WAITLISTED");
        ticketRepository.saveAll(List.of(t1, t2, t3, t4, t5));

        log.info("Sample railway data initialized successfully.");
    }

    private Station createStation(
        String name,
        String location,
        String city,
        String state,
        List<String> facilities
    ) {
        Station s = new Station();
        s.setStationName(name);
        s.setStationLocation(location);
        s.setCity(city);
        s.setState(state);
        s.getFacilities().addAll(facilities);
        return s;
    }

    private Train createTrain(String name, String type, int coaches, List<Station> stops) {
        Train t = new Train();
        t.setTrainName(name);
        t.setTrainType(type);
        t.setTotalCoaches(coaches);
        t.getStations().addAll(stops);
        return t;
    }

    private Passenger createPassenger(
        String firstName,
        String middleName,
        String lastName,
        LocalDate dob,
        String gender,
        String email,
        Address address,
        List<String> phones,
        List<String> languages
    ) {
        Passenger p = new Passenger();
        p.setFirstName(firstName);
        p.setMiddleName(middleName);
        p.setLastName(lastName);
        p.setDateOfBirth(dob);
        p.setGender(gender);
        p.setEmail(email);
        p.setAddress(address);
        p.getPhones().addAll(phones);
        p.getLanguages().addAll(languages);
        return p;
    }

    private PlatformAllocation createAllocation(Station station, LocalTime arr, LocalTime dep, LocalDate date) {
        PlatformAllocation pa = new PlatformAllocation();
        pa.setStation(station);
        pa.setArrivalTime(arr);
        pa.setDepartureTime(dep);
        pa.setAllocatedDate(date);
        return pa;
    }

    private Booking createBooking(
        Passenger passenger,
        LocalDate bookingDate,
        LocalDate journeyDate,
        String bookingClass,
        BigDecimal totalAmount,
        String status
    ) {
        Booking b = new Booking();
        b.setPassenger(passenger);
        b.setBookingDate(bookingDate);
        b.setJourneyDate(journeyDate);
        b.setBookingClass(bookingClass);
        b.setTotalAmount(totalAmount);
        b.setStatus(status);
        return b;
    }

    private Ticket createTicket(
        Booking booking,
        Train train,
        PlatformAllocation allocation,
        List<String> pnrs,
        String seatNumber,
        BigDecimal fare,
        String status
    ) {
        Ticket t = new Ticket();
        t.setBooking(booking);
        t.setTrain(train);
        t.setPlatformAllocation(allocation);
        for (String pnr : pnrs) {
            t.addPnrValue(pnr);
        }
        t.setSeatNumber(seatNumber);
        t.setFare(fare);
        t.setStatus(status);
        return t;
    }
}
