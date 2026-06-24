import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getByPnr } from "../../services/bookingService";
import { formatDate, formatTime, formatCurrency } from "../../utils/helpers";
import { CheckCircle2, Bus, MapPin, Calendar, User, Download, ArrowRight } from "lucide-react";
import Spinner from "../../components/common/Spinner";

export default function BookingSuccessPage() {
  const { pnr } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getByPnr(pnr)
      .then(r => setBooking(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [pnr]);

  if (loading) return <Spinner text="Loading ticket..." />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-3" />
        <h1 className="text-3xl font-extrabold text-gray-900">Booking Confirmed!</h1>
        <p className="text-gray-500 mt-1">Your e-ticket has been sent to your email</p>
      </div>

      {booking && (
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
          {/* Ticket Header */}
          <div className="bg-brand text-white p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bus className="w-6 h-6 text-yellow-400" />
                <span className="font-bold text-lg">{booking.busName}</span>
              </div>
              <span className="bg-yellow-400 text-brand text-sm font-bold px-3 py-1 rounded-full">CONFIRMED</span>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-extrabold">{formatTime(booking.departureTime)}</p>
                <p className="text-blue-200 text-sm flex items-center gap-1"><MapPin className="w-3 h-3" />{booking.sourceCity}</p>
              </div>
              <div className="text-center text-blue-200 text-xs">
                <div className="flex items-center gap-1">──────</div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-extrabold">{formatTime(booking.arrivalTime)}</p>
                <p className="text-blue-200 text-sm flex items-center justify-end gap-1"><MapPin className="w-3 h-3" />{booking.destinationCity}</p>
              </div>
            </div>
          </div>

          {/* Dotted divider */}
          <div className="flex items-center px-6 -my-0.5">
            <div className="w-5 h-5 rounded-full bg-gray-100 border border-gray-200 -ml-8 shrink-0" />
            <div className="flex-1 border-t-2 border-dashed border-gray-200 mx-2" />
            <div className="w-5 h-5 rounded-full bg-gray-100 border border-gray-200 -mr-8 shrink-0" />
          </div>

          {/* Ticket Body */}
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">PNR Number</p>
                <p className="font-bold text-brand text-lg tracking-widest">{booking.pnrNumber}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">Journey Date</p>
                <p className="font-semibold text-gray-900 flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-brand" /> {formatDate(booking.journeyDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">Seats</p>
                <p className="font-semibold text-gray-900">{booking.bookedSeats?.join(", ")}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">Boarding Point</p>
                <p className="font-semibold text-gray-900">{booking.boardingPoint}</p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <p className="text-xs text-gray-400 uppercase tracking-wide font-medium mb-2">Passengers</p>
              {booking.passengers?.map((p, i) => (
                <div key={i} className="flex items-center gap-2 text-sm py-1.5">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="font-medium text-gray-800">{p.name}</span>
                  <span className="text-gray-500">· {p.age}y · Seat {p.seatNumber}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
              <span className="font-bold text-gray-900">Total Paid</span>
              <span className="text-xl font-extrabold text-brand">{formatCurrency(booking.totalAmount)}</span>
            </div>
          </div>

          <div className="px-6 pb-6 flex gap-3">
            <Link to="/my-bookings" className="flex-1 btn-secondary text-center py-3 flex items-center justify-center gap-2">
              My Bookings <ArrowRight className="w-4 h-4" />
            </Link>
            <button className="flex-1 btn-primary flex items-center justify-center gap-2 py-3">
              <Download className="w-4 h-4" /> Download Ticket
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
