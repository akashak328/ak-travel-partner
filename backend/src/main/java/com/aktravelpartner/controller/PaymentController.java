package com.aktravelpartner.controller;
import com.aktravelpartner.dto.request.PaymentVerifyRequest;
import com.aktravelpartner.dto.response.ApiResponse;
import com.aktravelpartner.dto.response.PaymentOrderResponse;
import com.aktravelpartner.model.enums.BookingStatus;
import com.aktravelpartner.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/initiate")
    public ResponseEntity<ApiResponse<PaymentOrderResponse>> initiatePayment(
            @RequestParam Long bookingId,
            @RequestParam String paymentMethod) {
        PaymentOrderResponse response = paymentService.initiatePayment(bookingId, paymentMethod);
        return ResponseEntity.ok(ApiResponse.success("Payment order created", response));
    }

    @PostMapping("/verify")
    public ResponseEntity<ApiResponse<String>> verifyPayment(@RequestBody PaymentVerifyRequest request) {
        BookingStatus status = paymentService.verifyPayment(request);
        if (status == BookingStatus.CONFIRMED)
            return ResponseEntity.ok(ApiResponse.success("Payment successful. Booking confirmed!", "CONFIRMED"));
        return ResponseEntity.ok(ApiResponse.error("Payment verification failed"));
    }
}
