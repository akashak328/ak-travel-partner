package com.aktravelpartner.model.entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "cancellations")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Cancellation {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    @Column(nullable = false) private String reason;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal originalAmount;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal cancellationCharge;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal refundAmount;
    private String cancellationPolicy;
    private String cancelledBy;

    @CreationTimestamp private LocalDateTime cancelledAt;
    private LocalDateTime refundProcessedAt;
}
