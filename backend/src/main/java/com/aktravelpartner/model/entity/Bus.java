package com.aktravelpartner.model.entity;
import com.aktravelpartner.model.enums.BusType;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "buses")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Bus {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String busNumber;

    @Column(nullable = false)
    private String busName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BusType busType;

    @Column(nullable = false) private Integer totalSeats;
    @Column(nullable = false) private Integer totalRows;
    @Column(nullable = false) private Integer seatsPerRow;

    private Boolean hasAC;
    private Boolean hasWifi;
    private Boolean hasUSBCharging;
    private Boolean hasLiveTracking;
    private Boolean hasBlanket;
    private Boolean hasWater;
    private Boolean hasEntertainment;

    @Column(nullable = false) @Builder.Default
    private Boolean isActive = true;

    @JsonIgnoreProperties({"buses","user","password","createdAt","updatedAt"})
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "operator_id", nullable = false)
    private Operator operator;

    @JsonIgnore
    @OneToMany(mappedBy = "bus", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<Schedule> schedules = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;
}
