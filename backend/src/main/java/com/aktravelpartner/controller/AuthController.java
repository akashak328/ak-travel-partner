package com.aktravelpartner.controller;
import com.aktravelpartner.dto.request.LoginRequest;
import com.aktravelpartner.dto.request.RegisterRequest;
import com.aktravelpartner.dto.request.RegisterOperatorRequest;
import com.aktravelpartner.dto.response.ApiResponse;
import com.aktravelpartner.dto.response.AuthResponse;
import com.aktravelpartner.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Registration successful", authService.register(request)));
    }

    @PostMapping("/register/operator")
    public ResponseEntity<ApiResponse<AuthResponse>> registerOperator(
            @Valid @RequestBody RegisterOperatorRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Operator registration submitted. Awaiting admin approval.", authService.registerOperator(request)));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Login successful", authService.login(request)));
    }
}
