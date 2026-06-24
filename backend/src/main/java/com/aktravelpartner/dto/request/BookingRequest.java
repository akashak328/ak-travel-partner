package com.aktravelpartner.dto.request;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class BookingRequest {
    @NotNull
    private Long scheduleId;

    @NotEmpty
    private List<String> selectedSeats;

    @NotEmpty
    private List<PassengerRequest> passengers;

    @NotBlank
    private String boardingPoint;

    @NotBlank
    private String droppingPoint;

    @NotBlank
    private String contactName;

    @NotBlank @Pattern(regexp = "^[6-9]\\d{9}$")
    private String contactPhone;

    @NotBlank @Email
    private String contactEmail;
}
