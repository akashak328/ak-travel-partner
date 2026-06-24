import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useBooking } from "../context/BookingContext";
import { getSourceCities, getDestCities } from "../services/busService";

export default function HomePage() {
  const navigate = useNavigate();
  const { setSearchData } = useBooking();
  const [source, setSource]         = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate]             = useState("");
  const [sourceCities, setSourceCities] = useState([]);
  const [destCities, setDestCities] = useState([]);
  const [loading, setLoading]       = useState(false);

  const FALLBACK_CITIES = [
    "Chennai","Bangalore","Coimbatore","Hyderabad","Mumbai",
    "Pune","Delhi","Jaipur","Vijayawada","Mysore"
  ];

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setDate(today);

    getSourceCities()
      .then(r => setSourceCities(r.data.data?.length ? r.data.data : FALLBACK_CITIES))
      .catch(() => setSourceCities(FALLBACK_CITIES));

    getDestCities()
      .then(r => setDestCities(r.data.data?.length ? r.data.data : FALLBACK_CITIES))
      .catch(() => setDestCities(FALLBACK_CITIES));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!source || !destination || !date) return alert("Please fill all fields");
    if (source === destination) return alert("Source and destination cannot be same");
    setSearchData({ source, destination, date });
    navigate(`/search?from=${source}&to=${destination}&date=${date}`);
  };

  const popularRoutes = [
    { from: "Chennai", to: "Bangalore" },
    { from: "Mumbai", to: "Pune" },
    { from: "Delhi", to: "Jaipur" },
    { from: "Bangalore", to: "Hyderabad" },
    { from: "Hyderabad", to: "Vijayawada" },
    { from: "Coimbatore", to: "Chennai" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="bg-gradient-to-br from-secondary via-secondary to-primary text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 leading-tight">
            Book Bus Tickets <span className="text-accent">Instantly</span>
          </h1>
          <p className="text-lg text-blue-100">Safe, fast, and reliable bus booking across India</p>
        </div>

        {/* Search Box */}
        <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-2xl p-6">
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase">From</label>
              <select value={source} onChange={e => setSource(e.target.value)} className="input-field text-gray-800" required>
                <option value="">Select City</option>
                {sourceCities.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase">To</label>
              <select value={destination} onChange={e => setDestination(e.target.value)} className="input-field text-gray-800" required>
                <option value="">Select City</option>
                {destCities.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase">Date</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                className="input-field text-gray-800" required />
            </div>
            <button type="submit" className="btn-primary py-3 text-base w-full" disabled={loading}>
              {loading ? "Searching..." : "🔍 Search Buses"}
            </button>
          </form>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[["10,000+","Daily Passengers"],["500+","Bus Operators"],["1,200+","Routes"],["98%","On-Time Rate"]].map(([n,l]) => (
            <div key={l}><p className="text-3xl font-extrabold text-primary">{n}</p><p className="text-gray-500 text-sm mt-1">{l}</p></div>
          ))}
        </div>
      </div>

      {/* Popular Routes */}
      <div className="max-w-6xl mx-auto px-4 py-14">
        <h2 className="text-2xl font-bold text-secondary mb-2">Popular Routes</h2>
        <p className="text-gray-500 text-sm mb-6">Most booked routes on AK Travel Partner</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {popularRoutes.map(r => (
            <button key={r.from+r.to} onClick={() => {
              setSource(r.from); setDestination(r.to);
              setSearchData({ source: r.from, destination: r.to, date });
              navigate(`/search?from=${r.from}&to=${r.to}&date=${date}`);
            }} className="bg-white border border-gray-200 rounded-xl p-4 text-left hover:shadow-md hover:border-primary transition-all">
              <div className="flex items-center gap-2">
                <span className="text-primary font-bold">{r.from}</span>
                <span className="text-gray-400">→</span>
                <span className="text-secondary font-bold">{r.to}</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">Multiple buses daily</p>
            </button>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="bg-gray-50 py-14">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-secondary text-center mb-10">Why AK Travel Partner?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              ["🔒","Secure Booking","JWT-secured login, encrypted payments, instant PNR confirmation"],
              ["💰","Best Prices","Transparent pricing with GST breakdown. No hidden charges."],
              ["🎫","Easy Cancellation","Hassle-free cancellations with automatic refund processing"]
            ].map(([icon, title, desc]) => (
              <div key={title} className="card text-center hover:shadow-lg transition-shadow">
                <div className="text-5xl mb-4">{icon}</div>
                <h3 className="font-bold text-secondary text-lg mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
