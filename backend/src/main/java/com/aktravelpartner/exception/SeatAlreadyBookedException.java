package com.aktravelpartner.exception;
public class SeatAlreadyBookedException extends RuntimeException {
    public SeatAlreadyBookedException(String seatNumber) {
        super("Seat " + seatNumber + " is already booked or locked.");
    }
}
