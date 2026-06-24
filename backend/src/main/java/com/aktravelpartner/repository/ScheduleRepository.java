package com.aktravelpartner.repository;
import com.aktravelpartner.model.entity.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
    @Query("SELECT s FROM Schedule s JOIN s.route r JOIN s.bus b " +
           "WHERE LOWER(r.sourceCity) LIKE LOWER(CONCAT('%',:source,'%')) " +
           "AND LOWER(r.destinationCity) LIKE LOWER(CONCAT('%',:dest,'%')) " +
           "AND s.journeyDate = :date " +
           "AND s.isActive = true " +
           "AND s.isCancelled = false " +
           "AND s.availableSeats > 0 " +
           "AND b.isActive = true " +
           "ORDER BY s.currentFare ASC")
    List<Schedule> searchSchedules(@Param("source") String source, @Param("dest") String dest, @Param("date") LocalDate date);
    List<Schedule> findByBusIdAndJourneyDate(Long busId, LocalDate journeyDate);
    List<Schedule> findByBusOperatorId(Long operatorId);
    @Query("SELECT s FROM Schedule s WHERE s.bus.operator.id = :operatorId AND s.journeyDate >= :fromDate ORDER BY s.journeyDate")
    List<Schedule> findUpcomingByOperatorId(@Param("operatorId") Long operatorId, @Param("fromDate") LocalDate fromDate);
}
