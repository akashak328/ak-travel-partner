import React from "react";
import { useNavigate } from "react-router-dom";
import { useBooking } from "../../context/BookingContext";
import { formatCurrency, formatTime, calcDuration } from "../../utils/formatters";

export default function BusCard({ bus }) {
  const navigate           = useNavigate();
  const { setSelectedBus } = useBooking();

  const amenities = [
    bus.hasAC           && "AC",
    bus.hasWifi         && "WiFi",
    bus.hasUSBCharging  && "USB",
    bus.hasLiveTracking && "Live Track",
  ].filter(Boolean);

  const busTypeColor = {
    "AC_SLEEPER":  "bg-blue-100 text-blue-700",
    "AC_SEATER":   "bg-cyan-100 text-cyan-700",
    "VOLVO":       "bg-purple-100 text-purple-700",
    "LUXURY":      "bg-yellow-100 text-yellow-700",
    "SLEEPER":     "bg-green-100 text-green-700",
    "SEATER":      "bg-gray-100 text-gray-700",
    "SEMI_SLEEPER":"bg-orange-100 text-orange-700",
  };

  // Detect overnight journey — arrival hour < departure hour
  const isOvernight = () => {
    if (!bus.departureTime || !bus.arrivalTime) return false;
    const toMins = (t) => {
      const parts = Array.isArray(t) ? t : String(t).split(":");
      return parseInt(parts[0]) * 60 + parseInt(parts[1]);
    };
    return toMins(bus.arrivalTime) <= toMins(bus.departureTime);
  };

  const duration = bus.durationMinutes
    ? `${Math.floor(bus.durationMinutes / 60)}h ${bus.durationMinutes % 60 > 0 ? bus.durationMinutes % 60 + "m" : ""}`.trim()
    : calcDuration(bus.departureTime, bus.arrivalTime);

  const handleSelect = () => {
    setSelectedBus(bus);
    navigate(`/seat-selection/${bus.scheduleId}`);
  };

  return (
    <div className="card border border-gray-100 hover:shadow-lg transition-shadow duration-200">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

        {/* ── Left: Bus Info ── */}
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h3 className="font-bold text-secondary text-lg">{bus.busName}</h3>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${busTypeColor[bus.busType] || "bg-gray-100 text-gray-600"}`}>
              {bus.busType?.replace(/_/g, " ")}
            </span>
          </div>
          <p className="text-gray-500 text-sm mb-3">
            {bus.operatorName}
            {bus.operatorRating && (
              <span className="ml-2 text-yellow-500 font-medium">★ {bus.operatorRating}</span>
            )}
          </p>

          {/* Timing Row */}
          <div className="flex items-center gap-4">
            {/* Departure */}
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-800">{formatTime(bus.departureTime)}</p>
              <p className="text-xs text-gray-500 mt-0.5">{bus.sourceCity}</p>
            </div>

            {/* Duration */}
            <div className="flex-1 flex flex-col items-center">
              <p className="text-xs text-gray-400 mb-1">{duration}</p>
              <div className="w-full flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0"></div>
                <div className="flex-1 h-px border-t-2 border-dashed border-gray-300"></div>
                <div className="w-2 h-2 rounded-full bg-secondary flex-shrink-0"></div>
              </div>
              {isOvernight() && (
                <p className="text-xs text-orange-500 font-medium mt-1">🌙 Next Day</p>
              )}
            </div>

            {/* Arrival */}
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-800">{formatTime(bus.arrivalTime)}</p>
              <p className="text-xs text-gray-500 mt-0.5">{bus.destinationCity}</p>
            </div>
          </div>

          {/* Amenities */}
          {amenities.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {amenities.map(a => (
                <span key={a} className="text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full">
                  ✓ {a}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* ── Right: Fare & CTA ── */}
        <div className="flex flex-col items-end gap-3 min-w-[150px]">
          <div className="text-right">
            <p className="text-3xl font-extrabold text-primary">{formatCurrency(bus.fare)}</p>
            <p className="text-xs text-gray-500">per seat</p>
          </div>
          <div className="text-right">
            <p className={`text-sm font-semibold ${bus.availableSeats < 5 ? "text-red-500" : "text-green-600"}`}>
              {bus.availableSeats} seats left
            </p>
          </div>
          <button
            onClick={handleSelect}
            disabled={bus.availableSeats === 0}
            className="btn-primary w-full text-sm py-2.5"
          >
            {bus.availableSeats === 0 ? "Sold Out" : "Select Seats"}
          </button>
        </div>
      </div>
    </div>
  );
}
