import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyBookings, cancelBooking } from "../../services/bookingService";
import Spinner from "../../components/common/Spinner";
import { formatCurrency, formatDate, formatTime } from "../../utils/formatters";
import { toast } from "react-toastify";

const statusColor = {
  CONFIRMED: "bg-green-100 text-green-700",
  PENDING:   "bg-yellow-100 text-yellow-700",
  CANCELLED: "bg-red-100 text-red-700",
  COMPLETED: "bg-blue-100 text-blue-700",
};

function CancelModal({ booking, onClose, onConfirm }) {
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!reason.trim()) return toast.warning("Please enter a cancellation reason");
    setLoading(true);
    await onConfirm(booking.bookingId, reason);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <h3 className="font-bold text-secondary text-lg mb-1">Cancel Booking</h3>
        <p className="text-sm text-gray-500 mb-4">
          PNR: <strong>{booking.pnrNumber}</strong> — {booking.sourceCity} → {booking.destinationCity}
        </p>
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-4 text-xs text-yellow-800">
          ⚠️ Refund will be processed as per cancellation policy. Amount may vary based on time left before departure.
        </div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Reason for cancellation <span className="text-primary">*</span>
        </label>
        <textarea
          value={reason}
          onChange={e => setReason(e.target.value)}
          className="input-field resize-none mb-4"
          rows={3}
          placeholder="e.g. Change of plans, emergency, etc."
        />
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 border border-gray-300 text-gray-600 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-colors">
            Keep Booking
          </button>
          <button onClick={handleSubmit} disabled={loading}
            className="flex-1 bg-red-600 text-white py-2.5 rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50">
            {loading ? "Cancelling..." : "Confirm Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MyBookingsPage() {
  const [bookings, setBookings]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);

  useEffect(() => {
    getMyBookings()
      .then(r => setBookings(r.data.data || []))
      .catch(() => toast.error("Failed to load bookings"))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (bookingId, reason) => {
    try {
      await cancelBooking(bookingId, { reason });
      toast.success("Booking cancelled. Refund will be processed within 5-7 business days.");
      setBookings(prev => prev.map(b => b.bookingId === bookingId ? {...b, status:"CANCELLED"} : b));
      setCancelTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Cancellation failed");
    }
  };

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-secondary mb-2">My Bookings</h1>
      <p className="text-gray-500 text-sm mb-6">{bookings.length} booking(s) found</p>

      {cancelTarget && (
        <CancelModal
          booking={cancelTarget}
          onClose={() => setCancelTarget(null)}
          onConfirm={handleCancel}
        />
      )}

      {bookings.length === 0 ? (
        <div className="card text-center py-16">
          <div className="text-6xl mb-4">🎫</div>
          <h3 className="text-xl font-bold text-secondary mb-2">No bookings yet</h3>
          <p className="text-gray-400 text-sm mb-4">Book your first bus ticket to get started</p>
          <Link to="/" className="btn-primary inline-block">Search Buses</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(b => (
            <div key={b.bookingId} className="card border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <span className="font-bold text-secondary">PNR: {b.pnrNumber}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColor[b.status] || "bg-gray-100 text-gray-600"}`}>
                      {b.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600 mb-1">
                    <span className="font-medium text-gray-800">{b.sourceCity}</span>
                    <span className="text-gray-400">→</span>
                    <span className="font-medium text-gray-800">{b.destinationCity}</span>
                    <span className="text-gray-300">|</span>
                    <span>{formatDate(b.journeyDate)}</span>
                    <span className="text-gray-300">|</span>
                    <span>{formatTime(b.departureTime)}</span>
                  </div>
                  <p className="text-xs text-gray-500">
                    {b.busName} &nbsp;·&nbsp; Seats: <strong>{b.bookedSeats?.join(", ")}</strong>
                    &nbsp;·&nbsp; {b.passengers?.length} passenger(s)
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-bold text-primary text-lg">{formatCurrency(b.totalAmount)}</p>
                    <p className="text-xs text-gray-400">{b.paymentStatus}</p>
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/booking/${b.bookingId}`}
                      className="border border-secondary text-secondary text-sm py-2 px-4 rounded-lg hover:bg-secondary hover:text-white transition-colors">
                      View
                    </Link>
                    {b.status === "CONFIRMED" && (
                      <button
                        onClick={() => setCancelTarget(b)}
                        className="bg-red-50 text-red-600 border border-red-200 text-sm py-2 px-4 rounded-lg hover:bg-red-100 transition-colors">
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
