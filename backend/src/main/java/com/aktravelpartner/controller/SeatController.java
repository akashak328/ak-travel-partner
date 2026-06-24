package com.aktravelpartner.controller;
import com.aktravelpartner.dto.request.SeatLockRequest;
import com.aktravelpartner.dto.response.ApiResponse;
import com.aktravelpartner.dto.response.SeatLayoutResponse;
import com.aktravelpartner.exception.ResourceNotFoundException;
import com.aktravelpartner.repository.UserRepository;
import com.aktravelpartner.service.SeatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/seats")
@RequiredArgsConstructor
public class SeatController {

    private final SeatService    seatService;
    private final UserRepository userRepository;

    @GetMapping("/schedule/{scheduleId}")
    public ResponseEntity<ApiResponse<SeatLayoutResponse>> getSeatLayout(@PathVariable Long scheduleId) {
        SeatLayoutResponse layout = seatService.getSeatLayout(scheduleId);
        return ResponseEntity.ok(ApiResponse.success("Seat layout", layout));
    }

    @PostMapping("/lock")
    public ResponseEntity<ApiResponse<String>> lockSeats(
            @Valid @RequestBody SeatLockRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        Long userId = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"))
                .getId();

        seatService.lockSeats(request.getScheduleId(), request.getSeatNumbers(), userId);
        return ResponseEntity.ok(ApiResponse.success("Seats locked for 10 minutes", null));
    }
}
