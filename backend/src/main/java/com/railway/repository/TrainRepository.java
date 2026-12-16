package com.railway.repository;

import com.railway.entity.Train;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TrainRepository extends JpaRepository<Train, Long> {

    @Query("""
        SELECT DISTINCT t FROM Train t
        LEFT JOIN FETCH t.stations
        ORDER BY t.trainId DESC
    """)
    List<Train> findAllWithStations();

    @Query("""
        SELECT DISTINCT t FROM Train t
        LEFT JOIN FETCH t.stations
        WHERE t.trainId = :id
    """)
    Optional<Train> findByIdWithStations(@Param("id") Long id);

    @Query("""
        SELECT DISTINCT t FROM Train t
        LEFT JOIN FETCH t.stations
        WHERE CAST(t.trainId AS string) LIKE CONCAT('%', :q, '%')
           OR LOWER(t.trainName) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(t.trainType) LIKE LOWER(CONCAT('%', :q, '%'))
           OR EXISTS (
               SELECT s FROM Train t2 JOIN t2.stations s
               WHERE t2 = t AND LOWER(s.stationName) LIKE LOWER(CONCAT('%', :q, '%'))
           )
        ORDER BY t.trainId DESC
    """)
    List<Train> searchTrains(@Param("q") String query);
}
