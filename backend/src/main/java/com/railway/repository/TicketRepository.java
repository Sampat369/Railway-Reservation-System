package com.railway.repository;

import com.railway.entity.Ticket;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    @Query("""
        SELECT DISTINCT t FROM Ticket t
        JOIN FETCH t.booking b
        JOIN FETCH b.passenger
        JOIN FETCH t.train
        LEFT JOIN FETCH t.platformAllocation pa
        LEFT JOIN FETCH pa.station
        LEFT JOIN FETCH t.pnrEntries
        ORDER BY t.ticketId DESC
    """)
    List<Ticket> findAllWithDetails();

    @Query("""
        SELECT DISTINCT t FROM Ticket t
        JOIN FETCH t.booking b
        JOIN FETCH b.passenger
        JOIN FETCH t.train
        LEFT JOIN FETCH t.platformAllocation pa
        LEFT JOIN FETCH pa.station
        LEFT JOIN FETCH t.pnrEntries
        WHERE t.ticketId = :id
    """)
    Optional<Ticket> findByIdWithDetails(@Param("id") Long id);

    @Query("""
        SELECT DISTINCT t FROM Ticket t
        JOIN FETCH t.booking b
        JOIN FETCH b.passenger p
        JOIN FETCH t.train tr
        LEFT JOIN FETCH t.platformAllocation pa
        LEFT JOIN FETCH pa.station
        LEFT JOIN FETCH t.pnrEntries
        WHERE CAST(t.ticketId AS string) LIKE CONCAT('%', :q, '%')
           OR LOWER(t.seatNumber) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(t.status) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(tr.trainName) LIKE LOWER(CONCAT('%', :q, '%'))
           OR EXISTS (
               SELECT pe FROM Ticket t2 JOIN t2.pnrEntries pe
               WHERE t2 = t AND LOWER(pe.pnrNumber) LIKE LOWER(CONCAT('%', :q, '%'))
           )
        ORDER BY t.ticketId DESC
    """)
    List<Ticket> searchTickets(@Param("q") String query);

    @Query("""
        SELECT COUNT(pe) FROM TicketPnr pe
        WHERE UPPER(pe.pnrNumber) = UPPER(:pnr)
          AND (:excludeTicketId IS NULL OR pe.ticket.ticketId <> :excludeTicketId)
    """)
    long countPnrConflicts(@Param("pnr") String pnr, @Param("excludeTicketId") Long excludeTicketId);

    @Query("SELECT t.status, COUNT(t) FROM Ticket t GROUP BY t.status")
    List<Object[]> countGroupedByStatus();

    long countByTrainTrainId(Long trainId);

    long countByBookingBookingId(Long bookingId);
}
