import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useBooking } from "../../context/BookingContext";
import SeatLayout from "../../components/seat/SeatLayout";
import { lockSeats } from "../../services/busService";
import { formatCurrency } from "../../utils/formatters";
import { toast } from "react-toastify";

export default function SeatSelectionPage() {
  const { scheduleId }  = useParams();
  const navigate        = useNavigate();
  const { selectedBus, selectedSeats, setSelectedSeats } = useBooking();
  const [locking, setLocking] = useState(false);

  const totalFare = selectedSeats.length * (selectedBus?.fare || 0);

  const handleProceed = async () => {
    if (selectedSeats.length === 0) return toast.warning("Please select at least one seat");
    setLocking(true);
    try {
      await lockSeats(scheduleId, selectedSeats);
      toast.success("Seats locked! Proceed to fill passenger details.");
      navigate("/checkout");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to lock seats. Try again.");
      setSelectedSeats([]);
    } finally { setLocking(false); }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-secondary mb-2">Select Your Seats</h1>
      {selectedBus && (
        <p className="text-gray-500 text-sm mb-6">
          {selectedBus.busName} • {selectedBus.sourceCity} → {selectedBus.destinationCity} • {selectedBus.journeyDate}
        </p>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1">
          <SeatLayout scheduleId={scheduleId} />
        </div>

        {/* Booking Summary */}
        <div className="lg:w-72 shrink-0">
          <div className="card sticky top-20">
            <h3 className="font-bold text-secondary text-lg mb-4">Booking Summary</h3>
            {selectedBus && (
              <div className="space-y-2 text-sm text-gray-600 mb-4">
                <div className="flex justify-between"><span>Bus</span><span className="font-medium text-gray-800">{selectedBus.busName}</span></div>
                <div className="flex justify-between"><span>Type</span><span>{selectedBus.busType}</span></div>
                <div className="flex justify-between"><span>Departure</span><span>{selectedBus.departureTime}</span></div>
                <div className="flex justify-between"><span>Arrival</span><span>{selectedBus.arrivalTime}</span></div>
              </div>
            )}
            <hr className="my-3" />
            {selectedSeats.length > 0 ? (
              <>
                <div className="mb-3">
                  <p className="text-sm text-gray-500 mb-1">Selected Seats</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedSeats.map(s => (
                      <span key={s} className="bg-primary text-white text-xs px-2 py-0.5 rounded">{s}</span>
                    ))}
                  </div>
                </div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Fare × {selectedSeats.length}</span>
                  <span>{formatCurrency(selectedBus?.fare || 0)} × {selectedSeats.length}</span>
                </div>
                <div className="flex justify-between font-bold text-lg text-primary border-t pt-3 mt-3">
                  <span>Subtotal</span>
                  <span>{formatCurrency(totalFare)}</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">+ Taxes & convenience fee at checkout</p>
              </>
            ) : (
              <p className="text-gray-400 text-sm text-center py-4">No seats selected yet</p>
            )}
            <button onClick={handleProceed} disabled={selectedSeats.length === 0 || locking}
              className="btn-primary w-full mt-4">
              {locking ? "Locking seats..." : "Proceed to Checkout →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
