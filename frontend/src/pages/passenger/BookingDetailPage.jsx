import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getBooking, cancelBooking } from "../../services/bookingService";
import { formatDate, formatTime, formatCurrency, getStatusColor } from "../../utils/helpers";
import Spinner from "../../components/common/Spinner";
import { toast } from "react-toastify";
import { ArrowLeft, XCircle } from "lucide-react";

export default function BookingDetailPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [reason, setReason] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    getBooking(id)
      .then(r => setBooking(r.data.data))
      .catch(() => toast.error("Booking not found"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!reason.trim()) { toast.warning("Enter cancellation reason"); return; }
    setCancelling(true);
    try {
      const res = await cancelBooking(id, { reason });
      setBooking(res.data.data);
      toast.success("Booking cancelled. Refund initiated.");
      setShowCancel(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Cancellation failed");
    } finally { setCancelling(false); }
  };

  if (loading) return <Spinner />;
  if (!booking) return <div className="text-center py-20 text-gray-400">Booking not found</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => navigate("/my-bookings")} className="flex items-center gap-2 text-brand font-medium mb-6 hover:underline">
        <ArrowLeft className="w-4 h-4" /> Back to My Bookings
      </button>

      <div className="card mb-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-2xl font-bold text-gray-900">PNR: {booking.pnrNumber}</p>
            <p className="text-gray-500">{booking.busName} · {booking.operatorName}</p>
          </div>
          <span className={`text-sm font-bold px-3 py-1.5 rounded-full ${getStatusColor(booking.status)}`}>
            {booking.status}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm mb-6">
          {[
            ["From",      booking.sourceCity],
            ["To",        booking.destinationCity],
            ["Date",      formatDate(booking.journeyDate)],
            ["Departure", formatTime(booking.departureTime)],
            ["Boarding",  booking.boardingPoint],
            ["Dropping",  booking.droppingPoint],
            ["Seats",     booking.bookedSeats?.join(", ")],
            ["Payment",   booking.paymentStatus],
          ].map(([label, val]) => (
            <div key={label}>
              <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">{label}</p>
              <p className="font-semibold text-gray-900 mt-0.5">{val}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-100 pt-4 mb-4">
          <p className="font-semibold text-gray-900 mb-3">Passengers</p>
          {booking.passengers?.map((p, i) => (
            <div key={i} className="flex items-center gap-4 text-sm py-2 border-b border-gray-50 last:border-0">
              <span className="w-7 h-7 rounded-full bg-blue-100 text-brand font-bold flex items-center justify-center text-xs">{i+1}</span>
              <span className="font-medium text-gray-900">{p.name}</span>
              <span className="text-gray-500">{p.age}y · {p.gender}</span>
              <span className="ml-auto text-gray-500">Seat {p.seatNumber}</span>
            </div>
          ))}
        </div>

        <div className="flex justify-between font-bold text-lg border-t border-gray-100 pt-4">
          <span>Total Amount</span>
          <span className="text-brand">{formatCurrency(booking.totalAmount)}</span>
        </div>
      </div>

      {booking.status === "CONFIRMED" && (
        <div>
          {!showCancel ? (
            <button onClick={() => setShowCancel(true)}
              className="flex items-center gap-2 text-red-600 font-semibold border border-red-200 px-5 py-2.5 rounded-xl hover:bg-red-50 transition-colors">
              <XCircle className="w-5 h-5" /> Cancel Booking
            </button>
          ) : (
            <div className="card border border-red-200">
              <h3 className="font-bold text-red-700 mb-3">Cancel Booking</h3>
              <p className="text-sm text-gray-600 mb-4">Refund will be processed per our cancellation policy.</p>
              <textarea value={reason} onChange={e => setReason(e.target.value)}
                rows={3} placeholder="Reason for cancellation..."
                className="input-field mb-4 resize-none" />
              <div className="flex gap-3">
                <button onClick={handleCancel} disabled={cancelling}
                  className="btn-primary bg-red-600 hover:bg-red-700 disabled:opacity-60">
                  {cancelling ? "Cancelling..." : "Confirm Cancel"}
                </button>
                <button onClick={() => setShowCancel(false)} className="btn-secondary">Keep Booking</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
