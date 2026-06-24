package com.aktravelpartner.service;
import com.aktravelpartner.dto.request.BookingRequest;
import com.aktravelpartner.dto.request.CancelBookingRequest;
import com.aktravelpartner.dto.response.BookingResponse;
import com.aktravelpartner.exception.BadRequestException;
import com.aktravelpartner.exception.ResourceNotFoundException;
import com.aktravelpartner.exception.UnauthorizedException;
import com.aktravelpartner.model.entity.*;
import com.aktravelpartner.model.enums.BookingStatus;
import com.aktravelpartner.model.enums.PaymentStatus;
import com.aktravelpartner.repository.*;
import com.aktravelpartner.util.CancellationPolicyUtil;
import com.aktravelpartner.util.FareCalculatorUtil;
import com.aktravelpartner.util.PNRGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository      bookingRepository;
    private final ScheduleRepository     scheduleRepository;
    private final UserRepository         userRepository;
    private final CancellationRepository cancellationRepository;
    private final SeatService            seatService;
    private final FareCalculatorUtil     fareUtil;
    private final CancellationPolicyUtil cancellationUtil;
    private final PNRGenerator           pnrGenerator;
    private final EmailService           emailService;

    @Transactional
    public BookingResponse createBooking(BookingRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Schedule schedule = scheduleRepository.findById(request.getScheduleId())
                .orElseThrow(() -> new ResourceNotFoundException("Schedule", request.getScheduleId()));

        if (schedule.getAvailableSeats() < request.getSelectedSeats().size())
            throw new BadRequestException("Not enough seats available");

        seatService.lockSeats(schedule.getId(), request.getSelectedSeats(), user.getId());

        int        seatCount = request.getSelectedSeats().size();
        BigDecimal base      = schedule.getCurrentFare().multiply(BigDecimal.valueOf(seatCount));
        BigDecimal taxes     = fareUtil.calculateTaxes(schedule.getCurrentFare(), seatCount);
        BigDecimal conv      = fareUtil.getConvenienceFee();
        BigDecimal total     = base.add(taxes).add(conv);

        Booking booking = Booking.builder()
                .pnrNumber(pnrGenerator.generate())
                .user(user)
                .schedule(schedule)
                .bookedSeats(request.getSelectedSeats())
                .baseFare(base)
                .taxes(taxes)
                .convenienceFee(conv)
                .totalAmount(total)
                .status(BookingStatus.PENDING)
                .boardingPoint(request.getBoardingPoint())
                .droppingPoint(request.getDroppingPoint())
                .contactName(request.getContactName())
                .contactPhone(request.getContactPhone())
                .contactEmail(request.getContactEmail())
                .build();

        List<Passenger> passengers = request.getPassengers().stream().map(p ->
                Passenger.builder()
                        .name(p.getName()).age(p.getAge()).gender(p.getGender())
                        .seatNumber(p.getSeatNumber()).idType(p.getIdType()).idNumber(p.getIdNumber())
                        .booking(booking)
                        .build()
        ).collect(Collectors.toList());
        booking.setPassengers(passengers);

        Booking saved = bookingRepository.save(booking);
        schedule.setAvailableSeats(schedule.getAvailableSeats() - seatCount);
        scheduleRepository.save(schedule);

        return toBookingResponse(saved);
    }

    @Transactional
    public BookingResponse confirmBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", bookingId));
        booking.setStatus(BookingStatus.CONFIRMED);
        seatService.confirmSeats(booking.getSchedule().getId(), booking.getBookedSeats());
        Booking saved = bookingRepository.save(booking);
        emailService.sendBookingConfirmation(saved);
        return toBookingResponse(saved);
    }

    public List<BookingResponse> getUserBookings(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toBookingResponse).collect(Collectors.toList());
    }

    public BookingResponse getBookingByPnr(String pnr, String userEmail) {
        Booking booking = bookingRepository.findByPnrNumber(pnr)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found for PNR: " + pnr));
        if (!booking.getUser().getEmail().equals(userEmail))
            throw new UnauthorizedException("Access denied to this booking");
        return toBookingResponse(booking);
    }

    public BookingResponse getBookingById(Long id, String userEmail) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", id));
        if (!booking.getUser().getEmail().equals(userEmail))
            throw new UnauthorizedException("Access denied");
        return toBookingResponse(booking);
    }

    @Transactional
    public BookingResponse cancelBooking(Long bookingId, CancelBookingRequest request, String userEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", bookingId));

        if (!booking.getUser().getEmail().equals(userEmail))
            throw new UnauthorizedException("Access denied");
        if (booking.getStatus() == BookingStatus.CANCELLED)
            throw new BadRequestException("Booking is already cancelled");
        if (booking.getStatus() != BookingStatus.CONFIRMED)
            throw new BadRequestException("Only confirmed bookings can be cancelled");

        Schedule   schedule = booking.getSchedule();
        BigDecimal refund   = cancellationUtil.calculateRefund(booking.getTotalAmount(), schedule.getJourneyDate(), schedule.getDepartureTime());
        BigDecimal charge   = booking.getTotalAmount().subtract(refund);
        String     policy   = cancellationUtil.getPolicyDescription(schedule.getJourneyDate(), schedule.getDepartureTime());

        Cancellation cancellation = Cancellation.builder()
                .booking(booking).reason(request.getReason())
                .originalAmount(booking.getTotalAmount())
                .cancellationCharge(charge).refundAmount(refund)
                .cancellationPolicy(policy).cancelledBy("USER")
                .build();
        cancellationRepository.save(cancellation);

        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        seatService.releaseSeats(schedule.getId(), booking.getBookedSeats());
        schedule.setAvailableSeats(schedule.getAvailableSeats() + booking.getBookedSeats().size());
        scheduleRepository.save(schedule);

        if (booking.getPayment() != null) {
            booking.getPayment().setStatus(PaymentStatus.REFUNDED);
            booking.getPayment().setRefundAmount(refund);
        }

        emailService.sendCancellationConfirmation(booking, refund);
        return toBookingResponse(bookingRepository.save(booking));
    }

    private BookingResponse toBookingResponse(Booking b) {
        Schedule s = b.getSchedule();
        List<BookingResponse.PassengerInfo> pList = b.getPassengers().stream()
                .map(p -> BookingResponse.PassengerInfo.builder()
                        .name(p.getName()).age(p.getAge())
                        .gender(p.getGender()).seatNumber(p.getSeatNumber())
                        .build())
                .collect(Collectors.toList());

        return BookingResponse.builder()
                .bookingId(b.getId())
                .pnrNumber(b.getPnrNumber())
                .status(b.getStatus().name())
                .journeyDate(s.getJourneyDate())
                .departureTime(s.getDepartureTime())
                .arrivalTime(s.getArrivalTime())
                .sourceCity(s.getRoute().getSourceCity())
                .destinationCity(s.getRoute().getDestinationCity())
                .busName(s.getBus().getBusName())
                .busNumber(s.getBus().getBusNumber())
                .operatorName(s.getBus().getOperator().getCompanyName())
                .bookedSeats(b.getBookedSeats())
                .boardingPoint(b.getBoardingPoint())
                .droppingPoint(b.getDroppingPoint())
                .baseFare(b.getBaseFare())
                .taxes(b.getTaxes())
                .convenienceFee(b.getConvenienceFee())
                .totalAmount(b.getTotalAmount())
                .contactName(b.getContactName())
                .contactPhone(b.getContactPhone())
                .contactEmail(b.getContactEmail())
                .passengers(pList)
                .paymentStatus(b.getPayment() != null && b.getPayment().getStatus() != null
                        ? b.getPayment().getStatus().name() : "NOT_INITIATED")
                .paymentMethod(b.getPayment() != null ? b.getPayment().getPaymentMethod() : null)
                .bookedAt(b.getCreatedAt())
                .build();
    }
}
