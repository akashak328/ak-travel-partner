import React, { useState, useEffect } from "react";
import { getSeatLayout } from "../../services/busService";
import { useBooking } from "../../context/BookingContext";
import Spinner from "../common/Spinner";

export default function SeatLayout({ scheduleId, onSeatsSelected }) {
  const [layout, setLayout]   = useState(null);
  const [loading, setLoading] = useState(true);
  const { selectedSeats, setSelectedSeats } = useBooking();

  useEffect(() => {
    getSeatLayout(scheduleId)
      .then(r => setLayout(r.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [scheduleId]);

  if (loading) return <Spinner />;
  if (!layout)  return <p className="text-red-500">Failed to load seats.</p>;

  const rows = {};
  layout.seats.forEach(s => {
    if (!rows[s.rowNumber]) rows[s.rowNumber] = [];
    rows[s.rowNumber].push(s);
  });

  const toggleSeat = (seat) => {
    if (seat.status === "BOOKED" || seat.status === "LOCKED" || seat.status === "LADIES_ONLY") return;
    if (selectedSeats.includes(seat.seatNumber)) {
      const updated = selectedSeats.filter(s => s !== seat.seatNumber);
      setSelectedSeats(updated);
      onSeatsSelected?.(updated);
    } else {
      if (selectedSeats.length >= 6) { alert("Max 6 seats per booking"); return; }
      const updated = [...selectedSeats, seat.seatNumber];
      setSelectedSeats(updated);
      onSeatsSelected?.(updated);
    }
  };

  const getSeatClass = (seat) => {
    if (selectedSeats.includes(seat.seatNumber)) return "seat-selected";
    if (seat.status === "BOOKED")     return "seat-booked";
    if (seat.status === "LOCKED")     return "seat-locked";
    if (seat.status === "LADIES_ONLY") return "seat-ladies";
    return "seat-available";
  };

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-5 text-xs">
        {[["seat-available","Available"],["seat-selected","Selected"],["seat-booked","Booked"],["seat-locked","Locked"],["seat-ladies","Ladies Only"]].map(([cls, label]) => (
          <div key={label} className="flex items-center gap-1">
            <div className={`${cls} w-6 h-6 flex items-center justify-center`}></div>
            <span className="text-gray-600">{label}</span>
          </div>
        ))}
      </div>

      {/* Bus Front Indicator */}
      <div className="bg-gray-100 rounded-t-3xl text-center py-2 mb-4 text-xs text-gray-500 font-medium tracking-widest">
        🚌 FRONT
      </div>

      {/* Seats Grid */}
      <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
        {Object.keys(rows).sort((a,b) => a-b).map(row => (
          <div key={row} className="flex items-center gap-1 justify-center">
            <span className="text-xs text-gray-400 w-5 text-right">{row}</span>
            <div className="flex gap-1">
              {rows[row].sort((a,b) => a.columnNumber-b.columnNumber).map((seat, idx) => (
                <React.Fragment key={seat.id}>
                  {idx === 2 && <div className="w-4"></div>}
                  <button
                    onClick={() => toggleSeat(seat)}
                    className={`${getSeatClass(seat)} w-10 h-8 flex items-center justify-center`}
                    title={`Seat ${seat.seatNumber} (${seat.seatType})`}
                  >
                    {seat.seatNumber}
                  </button>
                </React.Fragment>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg flex justify-between text-sm">
        <span className="text-gray-600">Available: <strong className="text-green-600">{layout.availableSeats}</strong></span>
        <span className="text-gray-600">Selected: <strong className="text-primary">{selectedSeats.length}</strong></span>
        <span className="text-gray-600">Booked: <strong className="text-red-500">{layout.bookedSeats}</strong></span>
      </div>
    </div>
  );
}
