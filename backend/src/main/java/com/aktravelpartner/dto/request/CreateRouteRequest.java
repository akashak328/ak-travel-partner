package com.aktravelpartner.dto.request;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.util.List;

@Data
public class CreateRouteRequest {
    @NotBlank private String sourceCity;
    @NotBlank private String destinationCity;
    private String sourceState;
    private String destinationState;
    private Double distanceKm;
    private Integer estimatedDurationMinutes;
    private List<String> boardingPoints;
    private List<String> droppingPoints;
}
