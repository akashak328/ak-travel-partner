import { formatDate, formatTime, formatCurrency, getStatusColor } from "../../utils/helpers";
import { MapPin, Calendar, Clock, Bus, User } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function BookingCard({ booking }) {
  const navigate = useNavigate();
  return (
    <div className="card hover:shadow-md transition-shadow cursor-pointer"
         onClick={() => navigate(`/bookings/${booking.bookingId}`)}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="font-bold text-gray-900 text-lg">PNR: {booking.pnrNumber}</p>
          <p className="text-sm text-gray-500 flex items-center gap-1">
            <Bus className="w-4 h-4" /> {booking.busName} • {booking.operatorName}
          </p>
        </div>
        <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${getStatusColor(booking.status)}`}>
          {booking.status}
        </span>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="text-center">
          <p className="font-bold text-gray-900">{formatTime(booking.departureTime)}</p>
          <p className="text-xs text-gray-500 flex items-center gap-1"><MapPin className="w-3 h-3" />{booking.sourceCity}</p>
        </div>
        <div className="flex-1 border-t-2 border-dashed border-gray-200 mx-2" />
        <div className="text-center">
          <p className="font-bold text-gray-900">{formatTime(booking.arrivalTime)}</p>
          <p className="text-xs text-gray-500 flex items-center gap-1"><MapPin className="w-3 h-3" />{booking.destinationCity}</p>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm border-t border-gray-100 pt-3">
        <span className="text-gray-500 flex items-center gap-1">
          <Calendar className="w-4 h-4" /> {formatDate(booking.journeyDate)}
        </span>
        <span className="text-gray-500 flex items-center gap-1">
          <User className="w-4 h-4" /> {booking.passengers?.length || 0} passenger(s)
        </span>
        <span className="font-bold text-brand">{formatCurrency(booking.totalAmount)}</span>
      </div>
    </div>
  );
}
