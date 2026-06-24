package com.aktravelpartner.dto.request;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class CreateScheduleRequest {
    @NotNull private Long busId;
    @NotNull private Long routeId;
    @NotNull private LocalDate journeyDate;
    @NotNull private LocalTime departureTime;
    @NotNull private LocalTime arrivalTime;
    @NotNull @DecimalMin("1.0") private BigDecimal baseFare;
}
