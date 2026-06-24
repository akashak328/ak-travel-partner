package com.aktravelpartner.service;
import com.aktravelpartner.dto.response.SeatLayoutResponse;
import com.aktravelpartner.dto.response.SeatLayoutResponse.SeatInfo;
import com.aktravelpartner.exception.BadRequestException;
import com.aktravelpartner.exception.ResourceNotFoundException;
import com.aktravelpartner.exception.SeatAlreadyBookedException;
import com.aktravelpartner.model.entity.*;
import com.aktravelpartner.model.enums.SeatStatus;
import com.aktravelpartner.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SeatService {

    private final SeatRepository seatRepository;
    private final ScheduleRepository scheduleRepository;

    @Value("${app.seat.lock.ttl}")
    private int lockTtlMinutes;

    public SeatLayoutResponse getSeatLayout(Long scheduleId) {
        Schedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Schedule", scheduleId));
        List<Seat> seats = seatRepository.findByScheduleId(scheduleId);

        int available = (int) seats.stream().filter(s -> s.getStatus() == SeatStatus.AVAILABLE).count();
        int booked    = (int) seats.stream().filter(s -> s.getStatus() == SeatStatus.BOOKED).count();
        int locked    = (int) seats.stream().filter(s -> s.getStatus() == SeatStatus.LOCKED).count();

        List<SeatInfo> seatInfos = seats.stream().map(s -> SeatInfo.builder()
                .id(s.getId())
                .seatNumber(s.getSeatNumber())
                .rowNumber(s.getRowNumber())
                .columnNumber(s.getColumnNumber())
                .seatType(s.getSeatType())
                .status(s.getStatus().name())
                .build()).collect(Collectors.toList());

        return SeatLayoutResponse.builder()
                .scheduleId(scheduleId)
                .totalSeats(schedule.getBus().getTotalSeats())
                .availableSeats(available)
                .bookedSeats(booked)
                .lockedSeats(locked)
                .seats(seatInfos)
                .build();
    }

    @Transactional
    public void lockSeats(Long scheduleId, List<String> seatNumbers, Long userId) {
        if (seatNumbers.size() > 6)
            throw new BadRequestException("Cannot select more than 6 seats at once");

        List<Seat> seats = seatRepository.findByScheduleIdAndSeatNumberIn(scheduleId, seatNumbers);
        if (seats.size() != seatNumbers.size())
            throw new BadRequestException("One or more seat numbers are invalid");

        LocalDateTime lockExpiry = LocalDateTime.now().plusMinutes(lockTtlMinutes);

        for (Seat seat : seats) {
            if (seat.getStatus() == SeatStatus.BOOKED)
                throw new SeatAlreadyBookedException(seat.getSeatNumber());
            if (seat.getStatus() == SeatStatus.LOCKED) {
                if (!seat.getLockedByUserId().equals(userId))
                    throw new SeatAlreadyBookedException(seat.getSeatNumber());
            }
            seat.setStatus(SeatStatus.LOCKED);
            seat.setLockExpiresAt(lockExpiry);
            seat.setLockedByUserId(userId);
        }
        seatRepository.saveAll(seats);
    }

    @Transactional
    public void confirmSeats(Long scheduleId, List<String> seatNumbers) {
        List<Seat> seats = seatRepository.findByScheduleIdAndSeatNumberIn(scheduleId, seatNumbers);
        seats.forEach(s -> {
            s.setStatus(SeatStatus.BOOKED);
            s.setLockExpiresAt(null);
            s.setLockedByUserId(null);
        });
        seatRepository.saveAll(seats);
    }

    @Transactional
    public void releaseSeats(Long scheduleId, List<String> seatNumbers) {
        List<Seat> seats = seatRepository.findByScheduleIdAndSeatNumberIn(scheduleId, seatNumbers);
        seats.forEach(s -> {
            s.setStatus(SeatStatus.AVAILABLE);
            s.setLockExpiresAt(null);
            s.setLockedByUserId(null);
        });
        seatRepository.saveAll(seats);
    }

    @Scheduled(fixedRate = 60000)
    @Transactional
    public void releaseExpiredLocks() {
        int released = seatRepository.releaseExpiredLocks(LocalDateTime.now());
        if (released > 0)
            System.out.println("[SeatService] Released " + released + " expired seat locks.");
    }

    @Transactional
    public void generateSeatsForSchedule(Schedule schedule) {
        Bus bus = schedule.getBus();
        int rows = bus.getTotalRows();
        int cols = bus.getSeatsPerRow();
        // Supports up to 8 seats per row (A-H); first/last = WINDOW, rest = AISLE
        String[] colLabels = {"A", "B", "C", "D", "E", "F", "G", "H"};
        for (int r = 1; r <= rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (c >= colLabels.length) break;
                String seatNum  = r + colLabels[c];
                String seatType = (c == 0 || c == cols - 1) ? "WINDOW" : "AISLE";
                Seat seat = Seat.builder()
                        .seatNumber(seatNum)
                        .rowNumber(r)
                        .columnNumber(c + 1)
                        .seatType(seatType)
                        .status(SeatStatus.AVAILABLE)
                        .schedule(schedule)
                        .build();
                seatRepository.save(seat);
            }
        }
    }
}
