package com.aktravelpartner.dto.response;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Data @AllArgsConstructor @NoArgsConstructor @Builder
public class BookingResponse {
    private Long bookingId;
    private String pnrNumber;
    private String status;
    private LocalDate journeyDate;
    private LocalTime departureTime;
    private LocalTime arrivalTime;
    private String sourceCity;
    private String destinationCity;
    private String busName;
    private String busNumber;
    private String operatorName;
    private List<String> bookedSeats;
    private String boardingPoint;
    private String droppingPoint;
    private BigDecimal baseFare;
    private BigDecimal taxes;
    private BigDecimal convenienceFee;
    private BigDecimal totalAmount;
    private String contactName;
    private String contactPhone;
    private String contactEmail;
    private List<PassengerInfo> passengers;
    private String paymentStatus;
    private String paymentMethod;
    private LocalDateTime bookedAt;

    @Data @AllArgsConstructor @NoArgsConstructor @Builder
    public static class PassengerInfo {
        private String name;
        private Integer age;
        private String gender;
        private String seatNumber;
    }
}
