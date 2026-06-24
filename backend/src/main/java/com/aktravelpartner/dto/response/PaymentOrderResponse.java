package com.aktravelpartner.dto.response;
import lombok.*;
import java.math.BigDecimal;

@Data @AllArgsConstructor @NoArgsConstructor @Builder
public class PaymentOrderResponse {
    private String razorpayOrderId;
    private String razorpayKeyId;
    private BigDecimal amount;
    private String currency;
    private Long bookingId;
    private String pnrNumber;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
}
