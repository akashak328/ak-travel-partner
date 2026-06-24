package com.aktravelpartner.repository;
import com.aktravelpartner.model.entity.Booking;
import com.aktravelpartner.model.enums.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking>  findByPnrNumber(String pnrNumber);
    List<Booking>      findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Booking>      findByStatus(BookingStatus status);
    List<Booking>      findByScheduleId(Long scheduleId);

    @Query("SELECT COALESCE(SUM(b.totalAmount), 0) FROM Booking b " +
           "WHERE b.status = com.aktravelpartner.model.enums.BookingStatus.CONFIRMED")
    BigDecimal getTotalRevenue();

    @Query("SELECT COUNT(b) FROM Booking b " +
           "WHERE b.status = com.aktravelpartner.model.enums.BookingStatus.CONFIRMED")
    Long countConfirmedBookings();

    @Query(value = "SELECT COUNT(*) FROM bookings WHERE DATE(created_at) = :date", nativeQuery = true)
    Long countBookingsByDate(@Param("date") LocalDate date);
}
