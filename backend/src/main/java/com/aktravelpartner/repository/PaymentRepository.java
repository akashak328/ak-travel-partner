package com.aktravelpartner.repository;
import com.aktravelpartner.model.entity.Payment;
import com.aktravelpartner.model.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByBookingId(Long bookingId);
    Optional<Payment> findByRazorpayOrderId(String orderId);
    List<Payment> findByStatus(PaymentStatus status);
}
