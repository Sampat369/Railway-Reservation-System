package com.railway.repository;

import com.railway.entity.Station;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StationRepository extends JpaRepository<Station, Long> {

    @Query("""
        SELECT DISTINCT s FROM Station s
        LEFT JOIN FETCH s.facilities
        LEFT JOIN FETCH s.trains
        ORDER BY s.stationId DESC
    """)
    List<Station> findAllWithDetails();

    @Query("""
        SELECT DISTINCT s FROM Station s
        LEFT JOIN FETCH s.facilities
        LEFT JOIN FETCH s.trains
        WHERE s.stationId = :id
    """)
    Optional<Station> findByIdWithDetails(@Param("id") Long id);

    @Query("""
        SELECT DISTINCT s FROM Station s
        LEFT JOIN FETCH s.facilities
        LEFT JOIN FETCH s.trains
        WHERE CAST(s.stationId AS string) LIKE CONCAT('%', :q, '%')
           OR LOWER(s.stationName) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(s.stationLocation) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(s.city) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(s.state) LIKE LOWER(CONCAT('%', :q, '%'))
           OR EXISTS (
               SELECT f FROM Station s2 JOIN s2.facilities f
               WHERE s2 = s AND LOWER(f) LIKE LOWER(CONCAT('%', :q, '%'))
           )
        ORDER BY s.stationId DESC
    """)
    List<Station> searchStations(@Param("q") String query);

    boolean existsByStationNameIgnoreCaseAndCityIgnoreCase(String stationName, String city);

    boolean existsByStationNameIgnoreCaseAndCityIgnoreCaseAndStationIdNot(String stationName, String city, Long stationId);
}
