import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { searchBuses } from "../../services/busService";
import BusCard from "../../components/bus/BusCard";
import Spinner from "../../components/common/Spinner";
import { formatDate } from "../../utils/formatters";

export default function SearchResultsPage() {
  const [params]        = useSearchParams();
  const navigate        = useNavigate();
  const [buses, setBuses]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("fare");

  const source = params.get("from");
  const dest   = params.get("to");
  const date   = params.get("date");

  useEffect(() => {
    if (!source || !dest || !date) {
      navigate("/");
      return;
    }
    setLoading(true);
    setError(null);
    searchBuses(source, dest, date)
      .then(r => setBuses(r.data.data || []))
      .catch(err => {
        const msg = err.userMessage || err.response?.data?.message;
        if (err.code === "ECONNABORTED" || !err.response) {
          setError("Server is starting up (this takes ~60 seconds on free hosting). Please wait and try again.");
        } else {
          setError(msg || "Failed to search buses. Please try again.");
        }
      })
      .finally(() => setLoading(false));
  }, [source, dest, date]);

  const filtered = buses
    .filter(b => {
      if (filter === "all")    return true;
      if (filter === "ac")     return b.busType?.includes("AC");
      if (filter === "sleeper")return b.busType?.includes("SLEEPER");
      if (filter === "volvo")  return b.busType === "VOLVO";
      return true;
    })
    .sort((a, b) =>
      sortBy === "fare"  ? a.fare - b.fare :
      sortBy === "seats" ? b.availableSeats - a.availableSeats :
      sortBy === "dep"   ? String(a.departureTime).localeCompare(String(b.departureTime)) : 0
    );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-secondary">
          {source} <span className="text-gray-400 mx-1">→</span> {dest}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {formatDate(date)} &nbsp;·&nbsp;
          {loading ? "Searching..." : `${filtered.length} bus(es) found`}
        </p>
      </div>

      <div className="flex gap-6">
        {/* Filters */}
        <div className="hidden md:block w-56 shrink-0">
          <div className="card sticky top-20">
            <h3 className="font-semibold text-secondary mb-3 text-sm">Filter by Type</h3>
            {[["all","All Buses"],["ac","AC"],["sleeper","Sleeper"],["volvo","Volvo"]].map(([val, label]) => (
              <label key={val} className="flex items-center gap-2 text-sm py-1.5 cursor-pointer">
                <input type="radio" name="filter" value={val}
                  checked={filter===val} onChange={() => setFilter(val)}
                  className="accent-primary" />
                {label}
              </label>
            ))}
            <hr className="my-3 border-gray-100" />
            <h3 className="font-semibold text-secondary mb-3 text-sm">Sort By</h3>
            {[["fare","Lowest Fare"],["seats","Most Seats"],["dep","Earliest Departure"]].map(([val, label]) => (
              <label key={val} className="flex items-center gap-2 text-sm py-1.5 cursor-pointer">
                <input type="radio" name="sort" value={val}
                  checked={sortBy===val} onChange={() => setSortBy(val)}
                  className="accent-primary" />
                {label}
              </label>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 space-y-4">
          {loading ? (
            <div className="card text-center py-10">
              <Spinner size="lg" />
              <p className="text-gray-400 text-sm mt-3">Searching available buses...</p>
            </div>
          ) : error ? (
            <div className="card text-center py-12 border border-red-100 bg-red-50">
              <div className="text-4xl mb-3">⚠️</div>
              <p className="text-red-600 font-medium mb-2">{error}</p>
              <button onClick={() => { setLoading(true); setError(null); searchBuses(source, dest, date).then(r => setBuses(r.data.data || [])).catch(e => setError(e.userMessage || "Search failed")).finally(() => setLoading(false)); }}
                className="btn-primary text-sm mt-4 px-6 py-2">
                Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="card text-center py-14">
              <div className="text-6xl mb-4">🚌</div>
              <h3 className="text-lg font-bold text-secondary mb-2">No buses found</h3>
              <p className="text-gray-400 text-sm">Try a different date, or the operator may not have scheduled buses on this route yet.</p>
              <button onClick={() => navigate("/")} className="btn-outline mt-5 px-6 py-2 text-sm">
                Search Again
              </button>
            </div>
          ) : (
            filtered.map(bus => <BusCard key={bus.scheduleId} bus={bus} />)
          )}
        </div>
      </div>
    </div>
  );
}
