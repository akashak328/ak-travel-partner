package com.aktravelpartner.repository;
import com.aktravelpartner.model.entity.Seat;
import com.aktravelpartner.model.enums.SeatStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SeatRepository extends JpaRepository<Seat, Long> {

    List<Seat>     findByScheduleId(Long scheduleId);
    Optional<Seat> findByScheduleIdAndSeatNumber(Long scheduleId, String seatNumber);
    List<Seat>     findByScheduleIdAndStatus(Long scheduleId, SeatStatus status);
    int            countByScheduleIdAndStatus(Long scheduleId, SeatStatus status);
    List<Seat>     findByScheduleIdAndSeatNumberIn(Long scheduleId, List<String> seatNumbers);

    @Transactional
    @Modifying
    @Query("UPDATE Seat s SET s.status = com.aktravelpartner.model.enums.SeatStatus.AVAILABLE, " +
           "s.lockExpiresAt = NULL, s.lockedByUserId = NULL " +
           "WHERE s.status = com.aktravelpartner.model.enums.SeatStatus.LOCKED " +
           "AND s.lockExpiresAt < :now")
    int releaseExpiredLocks(@Param("now") LocalDateTime now);
}
