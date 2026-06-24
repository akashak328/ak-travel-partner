import React, { createContext, useContext, useState } from "react";

const BookingContext = createContext(null);

export const BookingProvider = ({ children }) => {
  const [searchData, setSearchData]     = useState(null);
  const [selectedBus, setSelectedBus]   = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookingDraft, setBookingDraft] = useState(null);

  const clearBooking = () => {
    setSearchData(null);
    setSelectedBus(null);
    setSelectedSeats([]);
    setBookingDraft(null);
  };

  return (
    <BookingContext.Provider value={{
      searchData, setSearchData,
      selectedBus, setSelectedBus,
      selectedSeats, setSelectedSeats,
      bookingDraft, setBookingDraft,
      clearBooking
    }}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => useContext(BookingContext);
