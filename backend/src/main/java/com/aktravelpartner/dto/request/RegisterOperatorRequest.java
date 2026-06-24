package com.aktravelpartner.dto.request;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegisterOperatorRequest {
    @NotBlank(message = "Company name is required")
    private String companyName;

    @NotBlank @Email(message = "Valid email required")
    private String email;

    @NotBlank @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;

    @NotBlank @Pattern(regexp = "^[6-9]\\d{9}$", message = "Valid 10-digit phone required")
    private String phone;

    @NotBlank(message = "Contact person name is required")
    private String contactPersonName;

    private String gstNumber;
    private String panNumber;
    private String address;
}
