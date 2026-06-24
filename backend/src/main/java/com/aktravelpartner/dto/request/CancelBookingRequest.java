package com.aktravelpartner.dto.request;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CancelBookingRequest {
    @NotBlank(message = "Cancellation reason is required")
    private String reason;
}
