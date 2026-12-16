package com.railway.repository;

import com.railway.entity.Passenger;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PassengerRepository extends JpaRepository<Passenger, Long> {

    @Query("""
        SELECT DISTINCT p FROM Passenger p
        LEFT JOIN FETCH p.phones
        LEFT JOIN FETCH p.languages
        ORDER BY p.passengerId DESC
    """)
    List<Passenger> findAllWithDetails();

    @Query("""
        SELECT DISTINCT p FROM Passenger p
        LEFT JOIN FETCH p.phones
        LEFT JOIN FETCH p.languages
        WHERE p.passengerId = :id
    """)
    Optional<Passenger> findByIdWithDetails(@Param("id") Long id);

    @Query("""
        SELECT DISTINCT p FROM Passenger p
        LEFT JOIN FETCH p.phones
        LEFT JOIN FETCH p.languages
        WHERE CAST(p.passengerId AS string) LIKE CONCAT('%', :q, '%')
           OR LOWER(p.firstName) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(COALESCE(p.middleName, '')) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(p.lastName) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(p.email) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(p.address.city) LIKE LOWER(CONCAT('%', :q, '%'))
           OR EXISTS (
               SELECT ph FROM Passenger p2 JOIN p2.phones ph
               WHERE p2 = p AND LOWER(ph) LIKE LOWER(CONCAT('%', :q, '%'))
           )
           OR EXISTS (
               SELECT lg FROM Passenger p3 JOIN p3.languages lg
               WHERE p3 = p AND LOWER(lg) LIKE LOWER(CONCAT('%', :q, '%'))
           )
        ORDER BY p.passengerId DESC
    """)
    List<Passenger> searchPassengers(@Param("q") String query);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndPassengerIdNot(String email, Long passengerId);
}
