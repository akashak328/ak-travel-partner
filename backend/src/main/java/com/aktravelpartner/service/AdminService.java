package com.aktravelpartner.service;
import com.aktravelpartner.dto.response.AdminDashboardResponse;
import com.aktravelpartner.exception.ResourceNotFoundException;
import com.aktravelpartner.model.entity.Operator;
import com.aktravelpartner.model.enums.BookingStatus;
import com.aktravelpartner.model.enums.OperatorStatus;
import com.aktravelpartner.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final OperatorRepository operatorRepository;
    private final BusRepository busRepository;
    private final RouteRepository routeRepository;
    private final BookingRepository bookingRepository;

    public AdminDashboardResponse getDashboard() {
        long pendingApprovals  = (long) operatorRepository.findByStatus(OperatorStatus.PENDING).size();
        long cancelledBookings = (long) bookingRepository.findByStatus(BookingStatus.CANCELLED).size();

        return AdminDashboardResponse.builder()
                .totalUsers(userRepository.count())
                .totalOperators(operatorRepository.count())
                .totalBuses(busRepository.count())
                .totalRoutes(routeRepository.count())
                .totalBookings(bookingRepository.count())
                .confirmedBookings(bookingRepository.countConfirmedBookings())
                .cancelledBookings(cancelledBookings)
                .totalRevenue(bookingRepository.getTotalRevenue())
                .todayBookings(bookingRepository.countBookingsByDate(LocalDate.now()))
                .pendingOperatorApprovals(pendingApprovals)
                .build();
    }

    public List<Operator> getPendingOperators() {
        return operatorRepository.findByStatus(OperatorStatus.PENDING);
    }

    @Transactional
    public Operator approveOperator(Long operatorId) {
        Operator op = operatorRepository.findById(operatorId)
                .orElseThrow(() -> new ResourceNotFoundException("Operator", operatorId));
        op.setStatus(OperatorStatus.APPROVED);
        return operatorRepository.save(op);
    }

    @Transactional
    public Operator rejectOperator(Long operatorId, String reason) {
        Operator op = operatorRepository.findById(operatorId)
                .orElseThrow(() -> new ResourceNotFoundException("Operator", operatorId));
        op.setStatus(OperatorStatus.REJECTED);
        return operatorRepository.save(op);
    }
}
