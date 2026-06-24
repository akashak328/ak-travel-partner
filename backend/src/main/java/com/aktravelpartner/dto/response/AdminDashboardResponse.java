package com.aktravelpartner.dto.response;
import lombok.*;
import java.math.BigDecimal;

@Data @AllArgsConstructor @NoArgsConstructor @Builder
public class AdminDashboardResponse {
    private Long totalUsers;
    private Long totalOperators;
    private Long totalBuses;
    private Long totalRoutes;
    private Long totalBookings;
    private Long confirmedBookings;
    private Long cancelledBookings;
    private BigDecimal totalRevenue;
    private Long todayBookings;
    private Long pendingOperatorApprovals;
}
