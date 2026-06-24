import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getBookingById } from "../../services/bookingService";
import Spinner from "../../components/common/Spinner";
import { formatCurrency, formatDate, formatTime } from "../../utils/formatters";

export default function BookingConfirmationPage() {
  const { id }          = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBookingById(id).then(r => setBooking(r.data.data)).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner size="lg" />;
  if (!booking) return <div className="text-center py-20 text-gray-500">Booking not found.</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="card text-center mb-6 border-2 border-green-300 bg-green-50">
        <div className="text-6xl mb-3">✅</div>
        <h1 className="text-2xl font-bold text-green-700 mb-1">Booking Confirmed!</h1>
        <p className="text-gray-600">A confirmation email has been sent to <strong>{booking.contactEmail}</strong></p>
      </div>

      <div className="card mb-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-secondary text-lg">PNR: {booking.pnrNumber}</h2>
          <span className="bg-green-100 text-green-700 text-sm font-semibold px-3 py-1 rounded-full">{booking.status}</span>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><p className="text-gray-500">Bus</p><p className="font-semibold">{booking.busName}</p></div>
          <div><p className="text-gray-500">Operator</p><p className="font-semibold">{booking.operatorName}</p></div>
          <div><p className="text-gray-500">From</p><p className="font-semibold">{booking.sourceCity}</p></div>
          <div><p className="text-gray-500">To</p><p className="font-semibold">{booking.destinationCity}</p></div>
          <div><p className="text-gray-500">Date</p><p className="font-semibold">{formatDate(booking.journeyDate)}</p></div>
          <div><p className="text-gray-500">Departure</p><p className="font-semibold">{formatTime(booking.departureTime)}</p></div>
          <div><p className="text-gray-500">Seats</p><p className="font-semibold">{booking.bookedSeats?.join(", ")}</p></div>
          <div><p className="text-gray-500">Boarding</p><p className="font-semibold">{booking.boardingPoint}</p></div>
        </div>
      </div>

      <div className="card mb-4">
        <h3 className="font-bold text-secondary mb-3">Passengers</h3>
        {booking.passengers?.map((p, i) => (
          <div key={i} className="flex justify-between text-sm py-2 border-b last:border-0">
            <span>{p.name} ({p.age}, {p.gender})</span>
            <span className="font-medium">Seat {p.seatNumber}</span>
          </div>
        ))}
      </div>

      <div className="card mb-6">
        <h3 className="font-bold text-secondary mb-3">Fare Breakdown</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600"><span>Base Fare</span><span>{formatCurrency(booking.baseFare)}</span></div>
          <div className="flex justify-between text-gray-600"><span>Taxes (GST 5%)</span><span>{formatCurrency(booking.taxes)}</span></div>
          <div className="flex justify-between text-gray-600"><span>Convenience Fee</span><span>{formatCurrency(booking.convenienceFee)}</span></div>
          <div className="flex justify-between font-bold text-primary text-base border-t pt-2">
            <span>Total Paid</span><span>{formatCurrency(booking.totalAmount)}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <Link to="/my-bookings" className="btn-secondary flex-1 text-center">View All Bookings</Link>
        <Link to="/"            className="btn-outline flex-1 text-center">Book Another</Link>
      </div>
    </div>
  );
}
