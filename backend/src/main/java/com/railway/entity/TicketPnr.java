package com.railway.entity;

import jakarta.persistence.*;
import java.util.Objects;

@Entity
@Table(
    name = "ticket_pnr",
    uniqueConstraints = @UniqueConstraint(name = "uk_ticket_pnr_number", columnNames = "pnr_number")
)
public class TicketPnr {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "pnr_id")
    private Long pnrId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "ticket_id",
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_ticket_pnr_ticket")
    )
    private Ticket ticket;

    @Column(name = "pnr_number", nullable = false, length = 30)
    private String pnrNumber;

    public TicketPnr() {
    }

    public TicketPnr(Ticket ticket, String pnrNumber) {
        this.ticket = ticket;
        this.pnrNumber = pnrNumber;
    }

    public Long getPnrId() {
        return pnrId;
    }

    public void setPnrId(Long pnrId) {
        this.pnrId = pnrId;
    }

    public Ticket getTicket() {
        return ticket;
    }

    public void setTicket(Ticket ticket) {
        this.ticket = ticket;
    }

    public String getPnrNumber() {
        return pnrNumber;
    }

    public void setPnrNumber(String pnrNumber) {
        this.pnrNumber = pnrNumber;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof TicketPnr other)) return false;
        return pnrNumber != null && Objects.equals(pnrNumber, other.pnrNumber);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(pnrNumber);
    }
}
