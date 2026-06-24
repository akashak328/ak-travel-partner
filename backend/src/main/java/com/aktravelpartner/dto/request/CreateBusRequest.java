package com.aktravelpartner.dto.request;
import com.aktravelpartner.model.enums.BusType;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CreateBusRequest {
    @NotBlank private String busNumber;
    @NotBlank private String busName;
    @NotNull  private BusType busType;
    @NotNull @Min(1) private Integer totalSeats;
    @NotNull private Integer totalRows;
    @NotNull private Integer seatsPerRow;
    private Boolean hasAC = false;
    private Boolean hasWifi = false;
    private Boolean hasUSBCharging = false;
    private Boolean hasLiveTracking = false;
    private Boolean hasBlanket = false;
    private Boolean hasWater = false;
}
