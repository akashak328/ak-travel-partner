package com.aktravelpartner.model.entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "schedules")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Schedule {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnoreProperties({"schedules","operator","hasAC","hasWifi","hasUSBCharging","hasLiveTracking","hasBlanket","hasWater","hasEntertainment","createdAt"})
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "bus_id", nullable = false)
    private Bus bus;

    @JsonIgnoreProperties({"schedules","boardingPoints","droppingPoints","createdAt"})
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "route_id", nullable = false)
    private Route route;

    @Column(nullable = false) private LocalDate  journeyDate;
    @Column(nullable = false) private LocalTime  departureTime;
    @Column(nullable = false) private LocalTime  arrivalTime;
    private Integer estimatedDurationMinutes;

    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal baseFare;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal currentFare;

    @Column(nullable = false) @Builder.Default
    private Integer availableSeats = 0;

    @Column(nullable = false) @Builder.Default private Boolean isActive    = true;
    @Column(nullable = false) @Builder.Default private Boolean isCancelled = false;

    @JsonIgnore
    @OneToMany(mappedBy = "schedule", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<Seat> seats = new ArrayList<>();

    @CreationTimestamp private LocalDateTime createdAt;
    @UpdateTimestamp   private LocalDateTime updatedAt;
}
