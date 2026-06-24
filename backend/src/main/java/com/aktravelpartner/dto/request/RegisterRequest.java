package com.aktravelpartner.dto.request;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank @Email(message = "Valid email required")
    private String email;

    @NotBlank @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;

    @NotBlank @Pattern(regexp = "^[6-9]\\d{9}$", message = "Valid 10-digit Indian phone required")
    private String phone;
}
