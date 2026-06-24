import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useBooking } from "../../context/BookingContext";
import { useAuth } from "../../context/AuthContext";
import { createBooking } from "../../services/bookingService";
import { initiatePayment, verifyPayment } from "../../services/paymentService";
import { formatCurrency } from "../../utils/formatters";
import { toast } from "react-toastify";

// Countdown timer — shows MM:SS from 10 minutes
function SeatLockTimer({ onExpire }) {
  const [seconds, setSeconds] = useState(10 * 60);
  const intervalRef = useRef(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          onExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [onExpire]);

  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  const isUrgent = seconds <= 120;

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold border
      ${isUrgent ? "bg-red-50 border-red-300 text-red-600 animate-pulse" : "bg-orange-50 border-orange-200 text-orange-600"}`}>
      ⏱️ Seats locked for: {m}:{s}
      {isUrgent && <span className="text-xs font-normal">— Hurry!</span>}
    </div>
  );
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { selectedBus, selectedSeats, setBookingDraft, clearBooking } = useBooking();
  const [step, setStep]         = useState(1);
  const [payMethod, setPayMethod] = useState("UPI");
  const [paying, setPaying]     = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking]   = useState(null);
  const [lockExpired, setLockExpired] = useState(false);

  const [contact, setContact] = useState({
    contactName: user?.fullName || "",
    contactPhone: "",
    contactEmail: user?.email || "",
    boardingPoint: "",
    droppingPoint: ""
  });

  const [passengers, setPassengers] = useState(
    (selectedSeats || []).map(s => ({
      name: "", age: "", gender: "MALE", seatNumber: s, idType: "", idNumber: ""
    }))
  );

  const handleLockExpired = () => {
    setLockExpired(true);
    toast.error("Seat lock expired! Please go back and select seats again.");
  };

  if (!selectedBus || !selectedSeats || selectedSeats.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">🎫</div>
        <p className="text-gray-500 mb-4">No seats selected. Please search for buses first.</p>
        <a href="/" className="btn-primary inline-block">Go to Home</a>
      </div>
    );
  }

  if (lockExpired) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">⏰</div>
        <h2 className="text-xl font-bold text-secondary mb-2">Seat Lock Expired</h2>
        <p className="text-gray-500 mb-6">Your seat reservation expired. Please search and select seats again.</p>
        <a href="/" className="btn-primary inline-block">Search Buses Again</a>
      </div>
    );
  }

  const baseFare = (selectedBus.fare || 0) * selectedSeats.length;
  const taxes    = Math.round(baseFare * 0.05);
  const conv     = 30;
  const total    = baseFare + taxes + conv;

  const updatePassenger = (i, field, value) => {
    const updated = [...passengers];
    updated[i] = { ...updated[i], [field]: value };
    setPassengers(updated);
  };

  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setContact(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateBooking = async () => {
    // Validate passengers
    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      if (!p.name.trim()) return toast.error(`Passenger ${i+1}: Name is required`);
      if (!p.age || p.age < 1 || p.age > 120) return toast.error(`Passenger ${i+1}: Valid age required`);
      if (!p.gender) return toast.error(`Passenger ${i+1}: Gender is required`);
    }
    if (!contact.contactName.trim()) return toast.error("Contact name is required");
    if (!contact.contactPhone.trim()) return toast.error("Contact phone is required");
    if (!contact.contactEmail.trim()) return toast.error("Contact email is required");
    if (!contact.boardingPoint.trim()) return toast.error("Boarding point is required");
    if (!contact.droppingPoint.trim()) return toast.error("Dropping point is required");

    setSubmitting(true);
    try {
      const res = await createBooking({
        scheduleId: selectedBus.scheduleId,
        selectedSeats,
        passengers: passengers.map(p => ({
          name: p.name, age: parseInt(p.age), gender: p.gender,
          seatNumber: p.seatNumber, idType: p.idType, idNumber: p.idNumber
        })),
        ...contact
      });
      const b = res.data.data;
      setBooking(b);
      setBookingDraft(b);
      setStep(2);
      toast.success("Details saved! Complete payment to confirm your booking.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create booking. Try again.");
    } finally { setSubmitting(false); }
  };

  const handlePayment = async () => {
    setPaying(true);
    try {
      const orderRes = await initiatePayment(booking.bookingId, payMethod);
      const order    = orderRes.data.data;
      const verifyRes = await verifyPayment({
        razorpayOrderId:   order.razorpayOrderId,
        razorpayPaymentId: "pay_mock_" + Date.now(),
        razorpaySignature: "mock_signature",
        bookingId: booking.bookingId
      });
      if (verifyRes.data.data === "CONFIRMED") {
        toast.success("🎉 Payment successful! Booking confirmed!");
        clearBooking();
        navigate(`/booking-confirmation/${booking.bookingId}`);
      } else {
        toast.error("Payment verification failed. Please try again.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Payment failed. Please try again.");
    } finally { setPaying(false); }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-secondary">Checkout</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {selectedBus.sourceCity} → {selectedBus.destinationCity} &nbsp;·&nbsp; {selectedBus.journeyDate}
          </p>
        </div>
        {step === 1 && <SeatLockTimer onExpire={handleLockExpired} />}
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2 mb-8">
        {[["1","Passenger Details"],["2","Payment"]].map(([n, label]) => (
          <div key={n} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
              ${step >= parseInt(n) ? "bg-primary text-white" : "bg-gray-100 text-gray-400"}`}>
              {step > parseInt(n) ? "✓" : n}
            </div>
            <span className={`text-sm font-medium hidden sm:block
              ${step >= parseInt(n) ? "text-primary" : "text-gray-400"}`}>
              {label}
            </span>
            {n === "1" && <div className="w-8 h-px bg-gray-300 mx-1"></div>}
          </div>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Content */}
        <div className="flex-1">

          {/* ── STEP 1: Passenger Details ── */}
          {step === 1 && (
            <div className="space-y-5">
              {passengers.map((p, i) => (
                <div key={i} className="card border border-gray-100">
                  <h3 className="font-bold text-secondary mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-primary text-white rounded-full text-xs flex items-center justify-center">{i+1}</span>
                    Passenger — Seat <span className="text-primary">{p.seatNumber}</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-1">
                      <label className="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
                      <input type="text" value={p.name}
                        onChange={e => updatePassenger(i, "name", e.target.value)}
                        className="input-field" placeholder="Full name" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Age *</label>
                      <input type="number" value={p.age}
                        onChange={e => updatePassenger(i, "age", e.target.value)}
                        className="input-field" placeholder="Age" min="1" max="120" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Gender *</label>
                      <select value={p.gender}
                        onChange={e => updatePassenger(i, "gender", e.target.value)}
                        className="input-field">
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}

              {/* Contact & Boarding */}
              <div className="card border border-gray-100">
                <h3 className="font-bold text-secondary mb-4">Contact & Journey Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Contact Name *</label>
                    <input type="text" name="contactName" value={contact.contactName}
                      onChange={handleContactChange} className="input-field" placeholder="Your name" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Phone Number *</label>
                    <input type="tel" name="contactPhone" value={contact.contactPhone}
                      onChange={handleContactChange} className="input-field" placeholder="10-digit mobile" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Email *</label>
                    <input type="email" name="contactEmail" value={contact.contactEmail}
                      onChange={handleContactChange} className="input-field" placeholder="your@email.com" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Boarding Point *</label>
                    <input type="text" name="boardingPoint" value={contact.boardingPoint}
                      onChange={handleContactChange} className="input-field"
                      placeholder="e.g. Chennai CMBT" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Dropping Point *</label>
                    <input type="text" name="droppingPoint" value={contact.droppingPoint}
                      onChange={handleContactChange} className="input-field"
                      placeholder="e.g. Majestic Bus Stand" />
                  </div>
                </div>
              </div>

              <button onClick={handleCreateBooking} disabled={submitting}
                className="btn-primary w-full py-3 text-base">
                {submitting ? "Saving details..." : "Continue to Payment →"}
              </button>
            </div>
          )}

          {/* ── STEP 2: Payment ── */}
          {step === 2 && (
            <div className="card">
              <h3 className="font-bold text-secondary text-lg mb-6">Choose Payment Method</h3>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {[
                  ["UPI",         "📱 UPI / GPay / PhonePe"],
                  ["CARD",        "💳 Credit / Debit Card"],
                  ["NET_BANKING", "🏦 Net Banking"],
                  ["WALLET",      "👛 Wallet"],
                ].map(([val, label]) => (
                  <button key={val} onClick={() => setPayMethod(val)}
                    className={`p-4 rounded-xl border-2 text-sm font-semibold transition-all text-left
                      ${payMethod === val
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                    {label}
                  </button>
                ))}
              </div>

              {/* Fare summary */}
              <div className="bg-gray-50 rounded-xl p-4 mb-6 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Base Fare × {selectedSeats.length} seat(s)</span>
                  <span>{formatCurrency(baseFare)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST (5%)</span>
                  <span>{formatCurrency(taxes)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Convenience Fee</span>
                  <span>{formatCurrency(conv)}</span>
                </div>
                <div className="flex justify-between font-bold text-base text-primary border-t pt-2 mt-2">
                  <span>Total Amount</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              <button onClick={handlePayment} disabled={paying}
                className="btn-primary w-full py-4 text-base">
                {paying ? "Processing..." : `🔒 Pay ${formatCurrency(total)} Securely`}
              </button>
              <p className="text-center text-xs text-gray-400 mt-3">
                🔐 Secured by Razorpay. Your payment information is encrypted.
              </p>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:w-72 shrink-0">
          <div className="card border border-gray-100 sticky top-20">
            <h3 className="font-bold text-secondary mb-4">Order Summary</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Bus</span>
                <span className="font-medium text-gray-800 text-right">{selectedBus.busName}</span>
              </div>
              <div className="flex justify-between">
                <span>Type</span>
                <span>{selectedBus.busType?.replace(/_/g," ")}</span>
              </div>
              <div className="flex justify-between">
                <span>Route</span>
                <span>{selectedBus.sourceCity} → {selectedBus.destinationCity}</span>
              </div>
              <div className="flex justify-between">
                <span>Date</span>
                <span>{selectedBus.journeyDate}</span>
              </div>
              <div className="flex justify-between">
                <span>Seats</span>
                <span className="font-medium text-primary">{selectedSeats.join(", ")}</span>
              </div>
              <div className="border-t pt-2 mt-2 flex justify-between font-bold text-base text-primary">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
