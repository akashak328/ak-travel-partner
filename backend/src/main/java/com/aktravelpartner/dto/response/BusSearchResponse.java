package com.aktravelpartner.dto.response;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Data @AllArgsConstructor @NoArgsConstructor @Builder
public class BusSearchResponse {
    private Long scheduleId;
    private Long busId;
    private String busName;
    private String busNumber;
    private String busType;
    private String operatorName;
    private Double operatorRating;
    private LocalDate journeyDate;
    private LocalTime departureTime;
    private LocalTime arrivalTime;
    private Integer durationMinutes;
    private String sourceCity;
    private String destinationCity;
    private BigDecimal fare;
    private Integer availableSeats;
    private Integer totalSeats;
    private Boolean hasAC;
    private Boolean hasWifi;
    private Boolean hasUSBCharging;
    private Boolean hasLiveTracking;
}
