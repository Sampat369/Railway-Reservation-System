package com.railway.repository;

import com.railway.entity.PlatformAllocation;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PlatformAllocationRepository extends JpaRepository<PlatformAllocation, Long> {

    @Query("""
        SELECT DISTINCT pa FROM PlatformAllocation pa
        JOIN FETCH pa.station
        LEFT JOIN FETCH pa.tickets t
        LEFT JOIN FETCH t.train
        LEFT JOIN FETCH t.pnrEntries
        ORDER BY pa.allocatedDate DESC, pa.arrivalTime ASC, pa.allocationId DESC
    """)
    List<PlatformAllocation> findAllWithDetails();

    @Query("""
        SELECT DISTINCT pa FROM PlatformAllocation pa
        JOIN FETCH pa.station
        LEFT JOIN FETCH pa.tickets t
        LEFT JOIN FETCH t.train
        LEFT JOIN FETCH t.pnrEntries
        WHERE pa.allocationId = :id
    """)
    Optional<PlatformAllocation> findByIdWithDetails(@Param("id") Long id);

    @Query("""
        SELECT DISTINCT pa FROM PlatformAllocation pa
        JOIN FETCH pa.station s
        LEFT JOIN FETCH pa.tickets t
        LEFT JOIN FETCH t.train
        LEFT JOIN FETCH t.pnrEntries
        WHERE CAST(pa.allocationId AS string) LIKE CONCAT('%', :q, '%')
           OR LOWER(s.stationName) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(s.city) LIKE LOWER(CONCAT('%', :q, '%'))
           OR CAST(pa.allocatedDate AS string) LIKE CONCAT('%', :q, '%')
        ORDER BY pa.allocatedDate DESC, pa.arrivalTime ASC, pa.allocationId DESC
    """)
    List<PlatformAllocation> searchAllocations(@Param("q") String query);

    long countByStationStationId(Long stationId);
}
