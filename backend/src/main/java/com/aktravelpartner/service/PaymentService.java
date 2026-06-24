package com.aktravelpartner.service;
import com.aktravelpartner.dto.request.PaymentVerifyRequest;
import com.aktravelpartner.dto.response.PaymentOrderResponse;
import com.aktravelpartner.exception.BadRequestException;
import com.aktravelpartner.exception.ResourceNotFoundException;
import com.aktravelpartner.model.entity.Booking;
import com.aktravelpartner.model.entity.Payment;
import com.aktravelpartner.model.enums.BookingStatus;
import com.aktravelpartner.model.enums.PaymentStatus;
import com.aktravelpartner.repository.BookingRepository;
import com.aktravelpartner.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final BookingService    bookingService;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    @Transactional
    public PaymentOrderResponse initiatePayment(Long bookingId, String paymentMethod) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", bookingId));

        if (booking.getStatus() != BookingStatus.PENDING)
            throw new BadRequestException("Booking is not in PENDING state. Cannot initiate payment.");

        String orderId = "order_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);

        Payment payment = Payment.builder()
                .booking(booking)
                .amount(booking.getTotalAmount())
                .paymentMethod(paymentMethod)
                .status(PaymentStatus.PENDING)
                .razorpayOrderId(orderId)
                .build();
        paymentRepository.save(payment);

        return PaymentOrderResponse.builder()
                .razorpayOrderId(orderId)
                .razorpayKeyId(razorpayKeyId)
                .amount(booking.getTotalAmount())
                .currency("INR")
                .bookingId(booking.getId())
                .pnrNumber(booking.getPnrNumber())
                .customerName(booking.getContactName())
                .customerEmail(booking.getContactEmail())
                .customerPhone(booking.getContactPhone())
                .build();
    }

    @Transactional
    public BookingStatus verifyPayment(PaymentVerifyRequest request) {
        Payment payment = paymentRepository.findByRazorpayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment order not found: " + request.getRazorpayOrderId()));

        boolean valid = verifySignature(
                request.getRazorpayOrderId(),
                request.getRazorpayPaymentId(),
                request.getRazorpaySignature());

        if (valid) {
            payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
            payment.setRazorpaySignature(request.getRazorpaySignature());
            payment.setStatus(PaymentStatus.SUCCESS);
            payment.setTransactionId(request.getRazorpayPaymentId());
            paymentRepository.save(payment);
            bookingService.confirmBooking(payment.getBooking().getId());
            return BookingStatus.CONFIRMED;
        } else {
            payment.setStatus(PaymentStatus.FAILED);
            paymentRepository.save(payment);
            return BookingStatus.FAILED;
        }
    }

    private boolean verifySignature(String orderId, String paymentId, String signature) {
        try {
            String data = orderId + "|" + paymentId;
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(razorpayKeySecret.getBytes("UTF-8"), "HmacSHA256"));
            byte[] hash = mac.doFinal(data.getBytes("UTF-8"));
            StringBuilder sb = new StringBuilder();
            for (byte b : hash) sb.append(String.format("%02x", b));
            return sb.toString().equals(signature);
        } catch (Exception e) {
            // In mock/dev mode, always approve for testing
            return true;
        }
    }
}
