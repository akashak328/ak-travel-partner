package com.aktravelpartner.controller;
import com.aktravelpartner.dto.request.BookingRequest;
import com.aktravelpartner.dto.request.CancelBookingRequest;
import com.aktravelpartner.dto.response.ApiResponse;
import com.aktravelpartner.dto.response.BookingResponse;
import com.aktravelpartner.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    public ResponseEntity<ApiResponse<BookingResponse>> createBooking(
            @Valid @RequestBody BookingRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        BookingResponse response = bookingService.createBooking(request, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Booking created. Proceed to payment.", response));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getMyBookings(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<BookingResponse> bookings = bookingService.getUserBookings(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("My bookings", bookings));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BookingResponse>> getBookingById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        BookingResponse response = bookingService.getBookingById(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Booking details", response));
    }

    @GetMapping("/pnr/{pnr}")
    public ResponseEntity<ApiResponse<BookingResponse>> getByPnr(
            @PathVariable String pnr,
            @AuthenticationPrincipal UserDetails userDetails) {
        BookingResponse response = bookingService.getBookingByPnr(pnr, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Booking found", response));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<BookingResponse>> cancelBooking(
            @PathVariable Long id,
            @Valid @RequestBody CancelBookingRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        BookingResponse response = bookingService.cancelBooking(id, request, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Booking cancelled. Refund will be processed.", response));
    }
}
