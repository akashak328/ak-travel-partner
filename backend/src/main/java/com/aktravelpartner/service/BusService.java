package com.aktravelpartner.service;
import com.aktravelpartner.dto.request.CreateBusRequest;
import com.aktravelpartner.dto.response.BusSearchResponse;
import com.aktravelpartner.exception.BadRequestException;
import com.aktravelpartner.exception.ResourceNotFoundException;
import com.aktravelpartner.model.entity.*;
import com.aktravelpartner.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BusService {

    private final BusRepository busRepository;
    private final ScheduleRepository scheduleRepository;
    private final OperatorRepository operatorRepository;

    public List<BusSearchResponse> searchBuses(String source, String destination, LocalDate date) {
        List<Schedule> schedules = scheduleRepository.searchSchedules(source, destination, date);
        return schedules.stream().map(this::toBusSearchResponse).collect(Collectors.toList());
    }

    @Transactional
    public Bus createBus(Long operatorId, CreateBusRequest request) {
        if (busRepository.findByBusNumber(request.getBusNumber()).isPresent())
            throw new BadRequestException("Bus number already exists: " + request.getBusNumber());

        Operator operator = operatorRepository.findById(operatorId)
                .orElseThrow(() -> new ResourceNotFoundException("Operator", operatorId));

        // Ensure operator is APPROVED before allowing bus creation
        if (operator.getStatus() != com.aktravelpartner.model.enums.OperatorStatus.APPROVED)
            throw new BadRequestException("Your operator account is " + operator.getStatus() +
                    ". Please wait for Admin approval before adding buses.");

        Bus bus = Bus.builder()
                .busNumber(request.getBusNumber())
                .busName(request.getBusName())
                .busType(request.getBusType())
                .totalSeats(request.getTotalSeats())
                .totalRows(request.getTotalRows())
                .seatsPerRow(request.getSeatsPerRow())
                .hasAC(request.getHasAC())
                .hasWifi(request.getHasWifi())
                .hasUSBCharging(request.getHasUSBCharging())
                .hasLiveTracking(request.getHasLiveTracking())
                .hasBlanket(request.getHasBlanket())
                .hasWater(request.getHasWater())
                .isActive(true)
                .operator(operator)
                .build();
        return busRepository.save(bus);
    }

    public List<Bus> getOperatorBuses(Long operatorId) {
        return busRepository.findByOperatorIdAndIsActive(operatorId, true);
    }

    public Bus getBusById(Long id) {
        return busRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bus", id));
    }

    private BusSearchResponse toBusSearchResponse(Schedule s) {
        Bus bus = s.getBus();
        return BusSearchResponse.builder()
                .scheduleId(s.getId())
                .busId(bus.getId())
                .busName(bus.getBusName())
                .busNumber(bus.getBusNumber())
                .busType(bus.getBusType().name())
                .operatorName(bus.getOperator().getCompanyName())
                .operatorRating(bus.getOperator().getRating())
                .journeyDate(s.getJourneyDate())
                .departureTime(s.getDepartureTime())
                .arrivalTime(s.getArrivalTime())
                .durationMinutes(s.getEstimatedDurationMinutes())
                .sourceCity(s.getRoute().getSourceCity())
                .destinationCity(s.getRoute().getDestinationCity())
                .fare(s.getCurrentFare())
                .availableSeats(s.getAvailableSeats())
                .totalSeats(bus.getTotalSeats())
                .hasAC(bus.getHasAC())
                .hasWifi(bus.getHasWifi())
                .hasUSBCharging(bus.getHasUSBCharging())
                .hasLiveTracking(bus.getHasLiveTracking())
                .build();
    }
}
