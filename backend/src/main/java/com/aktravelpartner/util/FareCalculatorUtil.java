package com.aktravelpartner.util;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
public class FareCalculatorUtil {
    private static final BigDecimal GST_RATE        = BigDecimal.valueOf(0.05);
    private static final BigDecimal CONVENIENCE_FEE = BigDecimal.valueOf(30.00);

    public BigDecimal calculateTaxes(BigDecimal baseFare, int seatCount) {
        return baseFare.multiply(BigDecimal.valueOf(seatCount))
                       .multiply(GST_RATE).setScale(2, RoundingMode.HALF_UP);
    }

    public BigDecimal getConvenienceFee() { return CONVENIENCE_FEE; }

    public BigDecimal calculateTotal(BigDecimal baseFare, int seatCount) {
        BigDecimal subtotal = baseFare.multiply(BigDecimal.valueOf(seatCount));
        BigDecimal taxes    = calculateTaxes(baseFare, seatCount);
        return subtotal.add(taxes).add(CONVENIENCE_FEE).setScale(2, RoundingMode.HALF_UP);
    }
}
