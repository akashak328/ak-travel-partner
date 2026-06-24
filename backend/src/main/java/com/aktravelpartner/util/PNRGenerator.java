package com.aktravelpartner.util;
import org.springframework.stereotype.Component;
import java.time.format.DateTimeFormatter;
import java.time.LocalDateTime;
import java.util.concurrent.ThreadLocalRandom;

@Component
public class PNRGenerator {
    public String generate() {
        String datePart = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyMMdd"));
        int random = ThreadLocalRandom.current().nextInt(100000, 999999);
        return "AK" + datePart + random;
    }
}
