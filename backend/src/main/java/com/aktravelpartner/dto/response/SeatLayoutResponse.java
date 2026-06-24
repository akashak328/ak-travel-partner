package com.aktravelpartner.dto.response;
import lombok.*;
import java.util.List;

@Data @AllArgsConstructor @NoArgsConstructor @Builder
public class SeatLayoutResponse {
    private Long scheduleId;
    private Integer totalSeats;
    private Integer availableSeats;
    private Integer bookedSeats;
    private Integer lockedSeats;
    private List<SeatInfo> seats;

    @Data @AllArgsConstructor @NoArgsConstructor @Builder
    public static class SeatInfo {
        private Long id;
        private String seatNumber;
        private Integer rowNumber;
        private Integer columnNumber;
        private String seatType;
        private String status;
    }
}
