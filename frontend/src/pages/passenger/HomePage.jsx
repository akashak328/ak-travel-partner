import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useBooking } from "../../context/BookingContext";
import { getSourceCities, getDestCities } from "../../services/busService";
import { Search, MapPin, Calendar, Shield, Clock, Star, ChevronDown } from "lucide-react";
import { format } from "date-fns";

export default function HomePage() {
  const [source, setSource]       = useState("");
  const [dest, setDest]           = useState("");
  const [date, setDate]           = useState(format(new Date(), "yyyy-MM-dd"));
  const [srcCities, setSrcCities] = useState([]);
  const [dstCities, setDstCities] = useState([]);
  const { setSearchParams } = useBooking();
  const navigate = useNavigate();

  useEffect(() => {
    getSourceCities().then(r => setSrcCities(r.data.data || [])).catch(() => {});
    getDestCities().then(r => setDstCities(r.data.data || [])).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!source || !dest || !date) return;
    setSearchParams({ source, destination: dest, date });
    navigate(`/search?source=${source}&dest=${dest}&date=${date}`);
  };

  const features = [
    { icon: Shield, title: "Safe & Secure", desc: "Verified operators, insured journeys" },
    { icon: Clock,  title: "Real-Time Updates", desc: "Live tracking and status alerts" },
    { icon: Star,   title: "Best Prices", desc: "Guaranteed lowest fares, no hidden charges" },
  ];

  const popularRoutes = [
    { from:"Chennai",   to:"Bangalore",  time:"6h",  price:"₹450" },
    { from:"Mumbai",    to:"Pune",        time:"3h",  price:"₹280" },
    { from:"Delhi",     to:"Agra",        time:"4h",  price:"₹350" },
    { from:"Hyderabad", to:"Vijayawada",  time:"5h",  price:"₹320" },
    { from:"Bangalore", to:"Coimbatore",  time:"7h",  price:"₹550" },
    { from:"Chennai",   to:"Madurai",     time:"8h",  price:"₹480" },
  ];

  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-br from-brand via-blue-900 to-teal py-20 px-4">
        <div className="max-w-4xl mx-auto text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
            Book Bus Tickets <span className="text-yellow-400">Instantly</span>
          </h1>
          <p className="text-blue-200 text-lg">1000+ routes · 500+ operators · 2M+ happy travellers</p>
        </div>

        {/* Search Box */}
        <form onSubmit={handleSearch}
          className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">From</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-brand" />
                <input list="src-list" value={source} onChange={e => setSource(e.target.value)}
                  placeholder="Departure city" className="input-field pl-9" required />
                <datalist id="src-list">
                  {srcCities.map(c => <option key={c} value={c} />)}
                </datalist>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">To</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-teal" />
                <input list="dst-list" value={dest} onChange={e => setDest(e.target.value)}
                  placeholder="Arrival city" className="input-field pl-9" required />
                <datalist id="dst-list">
                  {dstCities.map(c => <option key={c} value={c} />)}
                </datalist>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                <input type="date" value={date} min={format(new Date(), "yyyy-MM-dd")}
                  onChange={e => setDate(e.target.value)}
                  className="input-field pl-9" required />
              </div>
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-base">
                <Search className="w-5 h-5" /> Search Buses
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card text-center hover:shadow-md transition-shadow">
              <div className="flex justify-center mb-4">
                <div className="bg-blue-50 rounded-2xl p-4">
                  <Icon className="w-8 h-8 text-brand" />
                </div>
              </div>
              <h3 className="font-bold text-gray-900 text-lg mb-2">{title}</h3>
              <p className="text-gray-500 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Popular Routes */}
      <div className="bg-gray-50 py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Popular Routes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {popularRoutes.map(r => (
              <button key={r.from+r.to}
                onClick={() => { setSource(r.from); setDest(r.to); }}
                className="bg-white rounded-xl p-5 border border-gray-100 hover:border-brand hover:shadow-md transition-all text-left group">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-gray-900 group-hover:text-brand transition-colors">
                    {r.from} → {r.to}
                  </span>
                  <span className="text-brand font-bold text-lg">{r.price}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <Clock className="w-4 h-4" /> {r.time} journey
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
