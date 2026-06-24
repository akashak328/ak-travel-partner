package com.aktravelpartner.model.entity;
import com.aktravelpartner.model.enums.BookingStatus;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "bookings")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Booking {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String pnrNumber;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @JsonIgnoreProperties({"seats","bus","route"})
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "schedule_id", nullable = false)
    private Schedule schedule;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "booking_seats", joinColumns = @JoinColumn(name = "booking_id"))
    @Column(name = "seat_number") @Builder.Default
    private List<String> bookedSeats = new ArrayList<>();

    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal baseFare;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal taxes;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal convenienceFee;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal totalAmount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false) @Builder.Default
    private BookingStatus status = BookingStatus.PENDING;

    private String boardingPoint;
    private String droppingPoint;
    private String contactName;
    private String contactPhone;
    private String contactEmail;

    @OneToMany(mappedBy = "booking", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @Builder.Default
    private List<Passenger> passengers = new ArrayList<>();

    @JsonIgnoreProperties({"booking"})
    @OneToOne(mappedBy = "booking", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Payment payment;

    @JsonIgnore
    @OneToOne(mappedBy = "booking", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Cancellation cancellation;

    @CreationTimestamp private LocalDateTime createdAt;
    @UpdateTimestamp   private LocalDateTime updatedAt;
}
