package com.aktravelpartner.service;
import com.aktravelpartner.model.entity.Booking;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Async
    public void sendBookingConfirmation(Booking booking) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(booking.getContactEmail());
            msg.setSubject("Booking Confirmed - PNR: " + booking.getPnrNumber() + " | AK Travel Partner");
            msg.setText(buildConfirmationEmail(booking));
            mailSender.send(msg);
        } catch (Exception e) {
            System.err.println("Failed to send confirmation email: " + e.getMessage());
        }
    }

    @Async
    public void sendCancellationConfirmation(Booking booking, BigDecimal refund) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(booking.getContactEmail());
            msg.setSubject("Booking Cancelled - PNR: " + booking.getPnrNumber() + " | AK Travel Partner");
            msg.setText(buildCancellationEmail(booking, refund));
            mailSender.send(msg);
        } catch (Exception e) {
            System.err.println("Failed to send cancellation email: " + e.getMessage());
        }
    }

    private String buildConfirmationEmail(Booking b) {
        return "Dear " + b.getContactName() + ",\n\n" +
               "Your booking is CONFIRMED!\n\n" +
               "PNR Number    : " + b.getPnrNumber() + "\n" +
               "Journey       : " + b.getSchedule().getRoute().getSourceCity() + " -> " + b.getSchedule().getRoute().getDestinationCity() + "\n" +
               "Date          : " + b.getSchedule().getJourneyDate() + "\n" +
               "Departure     : " + b.getSchedule().getDepartureTime() + "\n" +
               "Seats         : " + String.join(", ", b.getBookedSeats()) + "\n" +
               "Total Paid    : Rs. " + b.getTotalAmount() + "\n" +
               "Boarding Point: " + b.getBoardingPoint() + "\n\n" +
               "Thank you for choosing AK Travel Partner!\n" +
               "Support: support@aktravelpartner.com";
    }

    private String buildCancellationEmail(Booking b, BigDecimal refund) {
        return "Dear " + b.getContactName() + ",\n\n" +
               "Your booking (PNR: " + b.getPnrNumber() + ") has been CANCELLED.\n\n" +
               "Refund Amount : Rs. " + refund + "\n" +
               "Refund will be processed within 5-7 business days.\n\n" +
               "AK Travel Partner Team";
    }
}
