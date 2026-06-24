package com.aktravelpartner.dto.request;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class PassengerRequest {
    @NotBlank
    private String name;

    @NotNull @Min(1) @Max(120)
    private Integer age;

    @NotBlank
    private String gender;

    @NotBlank
    private String seatNumber;

    private String idType;
    private String idNumber;
}
