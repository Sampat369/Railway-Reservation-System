package com.railway.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@Entity
@Table(name = "ticket")
public class Ticket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ticket_id")
    private Long ticketId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "booking_id",
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_ticket_booking")
    )
    private Booking booking;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "train_id",
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_ticket_train")
    )
    private Train train;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "allocation_id",
        foreignKey = @ForeignKey(name = "fk_ticket_allocation")
    )
    private PlatformAllocation platformAllocation;

    @OneToMany(mappedBy = "ticket", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private Set<TicketPnr> pnrEntries = new LinkedHashSet<>();

    @Column(name = "seat_number", nullable = false, length = 20)
    private String seatNumber;

    @Column(name = "fare", nullable = false, precision = 10, scale = 2)
    private BigDecimal fare;

    @Column(name = "status", nullable = false, length = 30)
    private String status;

    public Ticket() {
    }

    @Transient
    public List<String> getPnrs() {
        return pnrEntries.stream().map(TicketPnr::getPnrNumber).toList();
    }

    public void replacePnrs(Set<String> newPnrs) {
        pnrEntries.removeIf(existing -> !newPnrs.contains(existing.getPnrNumber()));
        Set<String> existingValues = new LinkedHashSet<>();
        for (TicketPnr entry : pnrEntries) {
            existingValues.add(entry.getPnrNumber());
        }
        for (String pnr : newPnrs) {
            if (!existingValues.contains(pnr)) {
                pnrEntries.add(new TicketPnr(this, pnr));
            }
        }
    }

    public void addPnrValue(String pnr) {
        boolean exists = pnrEntries.stream().anyMatch(e -> e.getPnrNumber().equalsIgnoreCase(pnr));
        if (!exists) {
            pnrEntries.add(new TicketPnr(this, pnr));
        }
    }

    public Long getTicketId() {
        return ticketId;
    }

    public void setTicketId(Long ticketId) {
        this.ticketId = ticketId;
    }

    public Booking getBooking() {
        return booking;
    }

    public void setBooking(Booking booking) {
        this.booking = booking;
    }

    public Train getTrain() {
        return train;
    }

    public void setTrain(Train train) {
        this.train = train;
    }

    public PlatformAllocation getPlatformAllocation() {
        return platformAllocation;
    }

    public void setPlatformAllocation(PlatformAllocation platformAllocation) {
        this.platformAllocation = platformAllocation;
    }

    public Set<TicketPnr> getPnrEntries() {
        return pnrEntries;
    }

    public void setPnrEntries(Set<TicketPnr> pnrEntries) {
        this.pnrEntries = pnrEntries;
    }

    public String getSeatNumber() {
        return seatNumber;
    }

    public void setSeatNumber(String seatNumber) {
        this.seatNumber = seatNumber;
    }

    public BigDecimal getFare() {
        return fare;
    }

    public void setFare(BigDecimal fare) {
        this.fare = fare;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Ticket other)) return false;
        return ticketId != null && Objects.equals(ticketId, other.ticketId);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
