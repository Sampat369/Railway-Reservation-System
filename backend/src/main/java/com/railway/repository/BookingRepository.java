package com.railway.repository;

import com.railway.entity.Booking;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("""
        SELECT DISTINCT b FROM Booking b
        JOIN FETCH b.passenger
        LEFT JOIN FETCH b.tickets t
        LEFT JOIN FETCH t.platformAllocation
        ORDER BY b.bookingId DESC
    """)
    List<Booking> findAllWithDetails();

    @Query("""
        SELECT DISTINCT b FROM Booking b
        JOIN FETCH b.passenger
        LEFT JOIN FETCH b.tickets t
        LEFT JOIN FETCH t.platformAllocation
        WHERE b.bookingId = :id
    """)
    Optional<Booking> findByIdWithDetails(@Param("id") Long id);

    @Query("""
        SELECT DISTINCT b FROM Booking b
        JOIN FETCH b.passenger p
        LEFT JOIN FETCH b.tickets t
        LEFT JOIN FETCH t.platformAllocation
        WHERE CAST(b.bookingId AS string) LIKE CONCAT('%', :q, '%')
           OR LOWER(p.firstName) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(p.lastName) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(b.bookingClass) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(b.status) LIKE LOWER(CONCAT('%', :q, '%'))
        ORDER BY b.bookingId DESC
    """)
    List<Booking> searchBookings(@Param("q") String query);

    @Query("SELECT b.status, COUNT(b) FROM Booking b GROUP BY b.status")
    List<Object[]> countGroupedByStatus();

    long countByPassengerPassengerId(Long passengerId);
}
