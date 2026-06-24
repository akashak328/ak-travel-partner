package com.aktravelpartner.model.entity;
import com.aktravelpartner.model.enums.OperatorStatus;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "operators")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Operator {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String companyName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false, unique = true)
    private String phone;

    @Column(nullable = false)
    private String contactPersonName;

    @Column(unique = true) private String gstNumber;
    @Column(unique = true) private String panNumber;
    private String address;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false) @Builder.Default
    private OperatorStatus status = OperatorStatus.PENDING;

    @JsonIgnore
    @Column(nullable = false)
    private String password;

    private String logoUrl;
    private Double rating;

    @Builder.Default
    private Integer totalTrips = 0;

    @JsonIgnore
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @JsonIgnore
    @OneToMany(mappedBy = "operator", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<Bus> buses = new ArrayList<>();

    @CreationTimestamp @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
