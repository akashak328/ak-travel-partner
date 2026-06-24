package com.aktravelpartner.service;
import com.aktravelpartner.dto.request.CreateScheduleRequest;
import com.aktravelpartner.exception.BadRequestException;
import com.aktravelpartner.exception.ResourceNotFoundException;
import com.aktravelpartner.model.entity.*;
import com.aktravelpartner.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ScheduleService {

    private final ScheduleRepository scheduleRepository;
    private final BusRepository busRepository;
    private final RouteRepository routeRepository;
    private final SeatService seatService;

    @Transactional
    public Schedule createSchedule(CreateScheduleRequest request) {
        Bus bus = busRepository.findById(request.getBusId())
                .orElseThrow(() -> new ResourceNotFoundException("Bus", request.getBusId()));
        Route route = routeRepository.findById(request.getRouteId())
                .orElseThrow(() -> new ResourceNotFoundException("Route", request.getRouteId()));

        List<Schedule> existing = scheduleRepository.findByBusIdAndJourneyDate(bus.getId(), request.getJourneyDate());
        if (!existing.isEmpty())
            throw new BadRequestException("Bus already has a schedule on this date");

        int duration = route.getEstimatedDurationMinutes() != null ? route.getEstimatedDurationMinutes() : 0;

        Schedule schedule = Schedule.builder()
                .bus(bus).route(route)
                .journeyDate(request.getJourneyDate())
                .departureTime(request.getDepartureTime())
                .arrivalTime(request.getArrivalTime())
                .estimatedDurationMinutes(duration)
                .baseFare(request.getBaseFare())
                .currentFare(request.getBaseFare())
                .availableSeats(bus.getTotalSeats())
                .isActive(true).isCancelled(false)
                .build();

        Schedule saved = scheduleRepository.save(schedule);
        seatService.generateSeatsForSchedule(saved);
        return saved;
    }

    public Schedule getScheduleById(Long id) {
        return scheduleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Schedule", id));
    }

    public List<Schedule> getOperatorSchedules(Long operatorId) {
        return scheduleRepository.findUpcomingByOperatorId(operatorId, LocalDate.now());
    }
}
