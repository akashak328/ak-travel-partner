package com.aktravelpartner.util;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.*;

@Component
public class CancellationPolicyUtil {

    public BigDecimal calculateRefund(BigDecimal totalAmount, LocalDate journeyDate, LocalTime departureTime) {
        LocalDateTime departure = LocalDateTime.of(journeyDate, departureTime);
        long hoursLeft = Duration.between(LocalDateTime.now(), departure).toHours();

        if (hoursLeft >= 72)  return totalAmount.multiply(BigDecimal.valueOf(0.90)).setScale(2, RoundingMode.HALF_UP);
        if (hoursLeft >= 48)  return totalAmount.multiply(BigDecimal.valueOf(0.75)).setScale(2, RoundingMode.HALF_UP);
        if (hoursLeft >= 24)  return totalAmount.multiply(BigDecimal.valueOf(0.50)).setScale(2, RoundingMode.HALF_UP);
        if (hoursLeft >= 4)   return totalAmount.multiply(BigDecimal.valueOf(0.25)).setScale(2, RoundingMode.HALF_UP);
        return BigDecimal.ZERO;
    }

    public String getPolicyDescription(LocalDate journeyDate, LocalTime departureTime) {
        LocalDateTime departure = LocalDateTime.of(journeyDate, departureTime);
        long hoursLeft = Duration.between(LocalDateTime.now(), departure).toHours();
        if (hoursLeft >= 72)  return "90% refund (72+ hrs before departure)";
        if (hoursLeft >= 48)  return "75% refund (48-72 hrs before departure)";
        if (hoursLeft >= 24)  return "50% refund (24-48 hrs before departure)";
        if (hoursLeft >= 4)   return "25% refund (4-24 hrs before departure)";
        return "No refund (less than 4 hrs before departure)";
    }
}
