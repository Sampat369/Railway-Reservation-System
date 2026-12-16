package com.railway.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@Entity
@Table(name = "booking")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "booking_id")
    private Long bookingId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "passenger_id",
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_booking_passenger")
    )
    private Passenger passenger;

    @Column(name = "booking_date", nullable = false)
    private LocalDate bookingDate;

    @Column(name = "journey_date", nullable = false)
    private LocalDate journeyDate;

    @Column(name = "booking_class", nullable = false, length = 50)
    private String bookingClass;

    @Column(name = "total_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;

    @Column(name = "status", nullable = false, length = 30)
    private String status;

    @OneToMany(mappedBy = "booking", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<Ticket> tickets = new ArrayList<>();

    public Booking() {
    }

    /**
     * Derived attribute Journey_Duration: not persisted as a database column.
     * Computed dynamically only when associated tickets provide >= 2 distinct platform allocations
     * with valid timing endpoints forming a positive journey duration.
     */
    @Transient
    public Long getJourneyDurationMinutes() {
        if (tickets == null || tickets.isEmpty()) {
            return null;
        }
        Set<PlatformAllocation> allocations = new LinkedHashSet<>();
        for (Ticket ticket : tickets) {
            if (ticket.getPlatformAllocation() != null) {
                allocations.add(ticket.getPlatformAllocation());
            }
        }
        if (allocations.size() < 2) {
            return null;
        }

        List<PlatformAllocation> ordered = allocations.stream()
            .filter(a -> a.getAllocatedDate() != null && (a.getDepartureTime() != null || a.getArrivalTime() != null))
            .sorted(Comparator
                .comparing(PlatformAllocation::getAllocatedDate)
                .thenComparing(a -> a.getDepartureTime() != null ? a.getDepartureTime() : a.getArrivalTime()))
            .toList();

        if (ordered.size() < 2) {
            return null;
        }

        PlatformAllocation origin = ordered.get(0);
        PlatformAllocation destination = ordered.get(ordered.size() - 1);

        LocalTime startTime = origin.getDepartureTime() != null ? origin.getDepartureTime() : origin.getArrivalTime();
        LocalTime endTime = destination.getArrivalTime() != null ? destination.getArrivalTime() : destination.getDepartureTime();

        LocalDateTime startDateTime = LocalDateTime.of(origin.getAllocatedDate(), startTime);
        LocalDateTime endDateTime = LocalDateTime.of(destination.getAllocatedDate(), endTime);

        if (!endDateTime.isAfter(startDateTime)) {
            return null;
        }
        return Duration.between(startDateTime, endDateTime).toMinutes();
    }

    @Transient
    public String getJourneyDuration() {
        Long minutes = getJourneyDurationMinutes();
        if (minutes == null) {
            return null;
        }
        long hours = minutes / 60;
        long mins = minutes % 60;
        if (hours > 0 && mins > 0) {
            return hours + "h " + mins + "m";
        }
        if (hours > 0) {
            return hours + "h";
        }
        return mins + "m";
    }

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public Passenger getPassenger() {
        return passenger;
    }

    public void setPassenger(Passenger passenger) {
        this.passenger = passenger;
    }

    public LocalDate getBookingDate() {
        return bookingDate;
    }

    public void setBookingDate(LocalDate bookingDate) {
        this.bookingDate = bookingDate;
    }

    public LocalDate getJourneyDate() {
        return journeyDate;
    }

    public void setJourneyDate(LocalDate journeyDate) {
        this.journeyDate = journeyDate;
    }

    public String getBookingClass() {
        return bookingClass;
    }

    public void setBookingClass(String bookingClass) {
        this.bookingClass = bookingClass;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public List<Ticket> getTickets() {
        return tickets;
    }

    public void setTickets(List<Ticket> tickets) {
        this.tickets = tickets;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Booking other)) return false;
        return bookingId != null && Objects.equals(bookingId, other.bookingId);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
