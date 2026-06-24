import React, { useEffect, useState } from "react";
import { addBus, getMyBuses, addSchedule, getMySchedules } from "../../services/operatorService";
import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Spinner from "../../components/common/Spinner";
import { formatCurrency } from "../../utils/formatters";
import { toast } from "react-toastify";

const BUS_TYPES = ["SEATER","SLEEPER","SEMI_SLEEPER","AC_SEATER","AC_SLEEPER","VOLVO","LUXURY"];

const EMPTY_BUS = {
  busNumber:"", busName:"", busType:"AC_SEATER",
  totalSeats:40, totalRows:10, seatsPerRow:4,
  hasAC:true, hasWifi:false, hasUSBCharging:false,
  hasLiveTracking:false, hasBlanket:false, hasWater:false
};
const EMPTY_SCHED = {
  busId:"", routeId:"", journeyDate:"", departureTime:"", arrivalTime:"", baseFare:""
};

export default function OperatorDashboard() {
  const { user } = useAuth();
  const [tab,          setTab]          = useState("buses");
  const [buses,        setBuses]        = useState([]);
  const [schedules,    setSchedules]    = useState([]);
  const [routes,       setRoutes]       = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [showBusForm,  setShowBusForm]  = useState(false);
  const [showSchedForm,setShowSchedForm]= useState(false);
  const [busForm,      setBusForm]      = useState(EMPTY_BUS);
  const [schedForm,    setSchedForm]    = useState(EMPTY_SCHED);
  const [submitting,   setSubmitting]   = useState(false);

  useEffect(() => {
    Promise.all([getMyBuses(), getMySchedules(), API.get("/routes")])
      .then(([b, s, r]) => {
        setBuses(b.data.data || []);
        setSchedules(s.data.data || []);
        setRoutes(r.data.data || []);
      })
      .catch(err => toast.error("Failed to load data: " + (err.response?.data?.message || err.message)))
      .finally(() => setLoading(false));
  }, []);

  const handleAddBus = async (e) => {
    e.preventDefault();
    if (Number(busForm.totalRows) * Number(busForm.seatsPerRow) !== Number(busForm.totalSeats))
      return toast.error(`Rows (${busForm.totalRows}) × Seats/Row (${busForm.seatsPerRow}) ≠ Total Seats (${busForm.totalSeats})`);
    setSubmitting(true);
    try {
      const res = await addBus({
        ...busForm,
        totalSeats: Number(busForm.totalSeats),
        totalRows: Number(busForm.totalRows),
        seatsPerRow: Number(busForm.seatsPerRow)
      });
      setBuses(prev => [...prev, res.data.data]);
      setBusForm(EMPTY_BUS);
      setShowBusForm(false);
      toast.success(`✅ Bus "${busForm.busName}" added successfully!`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add bus");
    } finally { setSubmitting(false); }
  };

  const handleAddSchedule = async (e) => {
    e.preventDefault();
    if (!schedForm.busId)      return toast.error("Please select a bus");
    if (!schedForm.routeId)    return toast.error("Please select a route");
    if (!schedForm.journeyDate)return toast.error("Please select journey date");
    if (!schedForm.baseFare || Number(schedForm.baseFare) <= 0)
      return toast.error("Enter a valid base fare");

    const today = new Date().toISOString().split("T")[0];
    if (schedForm.journeyDate < today) return toast.error("Journey date cannot be in the past");

    setSubmitting(true);
    try {
      await addSchedule({
        ...schedForm,
        busId:    Number(schedForm.busId),
        routeId:  Number(schedForm.routeId),
        baseFare: Number(schedForm.baseFare)
      });
      const fresh = await getMySchedules();
      setSchedules(fresh.data.data || []);
      setSchedForm(EMPTY_SCHED);
      setShowSchedForm(false);
      toast.success("✅ Schedule created! Seats auto-generated.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create schedule");
    } finally { setSubmitting(false); }
  };

  if (loading) return <Spinner size="lg" />;

  const approvedBuses = buses.filter(b => b.isActive);
  const todaySchedules = schedules.filter(s => !s.isCancelled);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-secondary">Operator Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Welcome, <strong>{user?.fullName}</strong> — manage your fleet</p>
        </div>
        <span className="bg-secondary text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest">Operator</span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          ["🚌","Total Buses",      buses.length,         "bg-blue-50 border-blue-100"],
          ["✅","Active Buses",     approvedBuses.length, "bg-green-50 border-green-100"],
          ["📅","Total Schedules",  schedules.length,     "bg-purple-50 border-purple-100"],
          ["🎫","Active Schedules", todaySchedules.length,"bg-yellow-50 border-yellow-100"],
        ].map(([icon,label,val,cls]) => (
          <div key={label} className={`card border ${cls} text-center`}>
            <div className="text-3xl mb-1">{icon}</div>
            <p className="text-2xl font-extrabold text-secondary">{val}</p>
            <p className="text-gray-500 text-xs mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-gray-200">
        {[["buses","🚌  My Buses"],["schedules","📅  Schedules"]].map(([key,label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-6 py-2.5 text-sm font-semibold border-b-2 transition-all -mb-px
              ${tab===key ? "border-primary text-primary" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
            {label}
          </button>
        ))}
      </div>

      {/* ── BUSES TAB ────────────────────────────────────────────────────────── */}
      {tab === "buses" && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-secondary">Fleet Management</h2>
            <button onClick={() => setShowBusForm(!showBusForm)}
              className={`text-sm font-semibold px-5 py-2 rounded-lg border transition-all
                ${showBusForm
                  ? "bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                  : "bg-primary text-white border-primary hover:bg-primary-dark"}`}>
              {showBusForm ? "✕ Cancel" : "+ Add New Bus"}
            </button>
          </div>

          {showBusForm && (
            <form onSubmit={handleAddBus} className="card border border-blue-100 bg-blue-50/20 mb-6">
              <h3 className="font-bold text-secondary text-base mb-4 flex items-center gap-2">
                🚌 Add New Bus
              </h3>

              {/* Basic Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Bus Number <span className="text-primary">*</span></label>
                  <input value={busForm.busNumber} onChange={e=>setBusForm({...busForm,busNumber:e.target.value})}
                    className="input-field" placeholder="e.g. TN01AB1234 (unique)" required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Bus Name <span className="text-primary">*</span></label>
                  <input value={busForm.busName} onChange={e=>setBusForm({...busForm,busName:e.target.value})}
                    className="input-field" placeholder="e.g. AK Express Deluxe" required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Bus Type <span className="text-primary">*</span></label>
                  <select value={busForm.busType} onChange={e=>setBusForm({...busForm,busType:e.target.value})} className="input-field">
                    {BUS_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g," ")}</option>)}
                  </select>
                </div>
              </div>

              {/* Seat Configuration */}
              <div className="bg-gray-50 rounded-xl p-4 mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Seat Configuration</p>
                <div className="grid grid-cols-3 gap-4">
                  {[["totalSeats","Total Seats","40"],["totalRows","Total Rows","10"],["seatsPerRow","Seats Per Row","4"]].map(([k,l,ph]) => (
                    <div key={k}>
                      <label className="block text-xs font-medium text-gray-600 mb-1">{l} <span className="text-primary">*</span></label>
                      <input type="number" value={busForm[k]} onChange={e=>setBusForm({...busForm,[k]:e.target.value})}
                        className="input-field" placeholder={ph} min="1" required />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  ⚠️ Rows × Seats Per Row must equal Total Seats.&nbsp;
                  <span className={Number(busForm.totalRows)*Number(busForm.seatsPerRow)===Number(busForm.totalSeats) ? "text-green-600 font-semibold" : "text-red-500 font-semibold"}>
                    {busForm.totalRows} × {busForm.seatsPerRow} = {Number(busForm.totalRows)*Number(busForm.seatsPerRow)}
                    {Number(busForm.totalRows)*Number(busForm.seatsPerRow)===Number(busForm.totalSeats) ? " ✓" : ` ≠ ${busForm.totalSeats}`}
                  </span>
                </p>
              </div>

              {/* Amenities */}
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Amenities</p>
              <div className="flex flex-wrap gap-3 mb-5">
                {[["hasAC","❄️ AC"],["hasWifi","📶 WiFi"],["hasUSBCharging","🔌 USB Charging"],
                  ["hasLiveTracking","📍 Live Tracking"],["hasBlanket","🛏️ Blanket"],["hasWater","💧 Water"]].map(([k,l]) => (
                  <label key={k} className={`flex items-center gap-2 px-3 py-2 rounded-full border cursor-pointer text-xs font-medium transition-all
                    ${busForm[k] ? "bg-green-50 border-green-300 text-green-700" : "border-gray-200 text-gray-500 hover:border-gray-400"}`}>
                    <input type="checkbox" checked={busForm[k]} onChange={e=>setBusForm({...busForm,[k]:e.target.checked})}
                      className="accent-green-600" />
                    {l}
                  </label>
                ))}
              </div>

              <button type="submit" disabled={submitting} className="btn-primary px-8 py-2.5 text-sm">
                {submitting ? "Adding Bus..." : "✓ Add Bus"}
              </button>
            </form>
          )}

          {buses.length === 0 ? (
            <div className="card border-dashed border-2 border-gray-200 text-center py-14">
              <div className="text-5xl mb-3">🚌</div>
              <p className="text-gray-500 font-medium">No buses added yet</p>
              <p className="text-gray-400 text-sm mt-1">Click "+ Add New Bus" above to add your first bus</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {buses.map(b => (
                <div key={b.id} className="card border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-bold text-secondary text-base">{b.busName}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{b.busNumber}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold
                      ${b.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                      {b.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs text-gray-500 mb-3">
                    <div><p className="text-gray-400">Type</p><p className="font-medium text-gray-700">{b.busType?.replace(/_/g," ")}</p></div>
                    <div><p className="text-gray-400">Seats</p><p className="font-medium text-gray-700">{b.totalSeats}</p></div>
                    <div><p className="text-gray-400">Layout</p><p className="font-medium text-gray-700">{b.totalRows}×{b.seatsPerRow}</p></div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {b.hasAC          && <span className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full">❄️ AC</span>}
                    {b.hasWifi        && <span className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full">📶 WiFi</span>}
                    {b.hasUSBCharging && <span className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full">🔌 USB</span>}
                    {b.hasLiveTracking&& <span className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full">📍 Tracking</span>}
                    {b.hasBlanket     && <span className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full">🛏️ Blanket</span>}
                    {b.hasWater       && <span className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full">💧 Water</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── SCHEDULES TAB ─────────────────────────────────────────────────────── */}
      {tab === "schedules" && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-secondary">Schedule Management</h2>
            <button onClick={() => setShowSchedForm(!showSchedForm)}
              className={`text-sm font-semibold px-5 py-2 rounded-lg border transition-all
                ${showSchedForm
                  ? "bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                  : "bg-primary text-white border-primary hover:bg-primary-dark"}`}>
              {showSchedForm ? "✕ Cancel" : "+ Add Schedule"}
            </button>
          </div>

          {buses.length === 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-4 text-sm text-yellow-800">
              ⚠️ You need to <strong>add at least one bus</strong> before creating a schedule. Go to the Buses tab first.
            </div>
          )}

          {showSchedForm && (
            <form onSubmit={handleAddSchedule} className="card border border-green-100 bg-green-50/20 mb-6">
              <h3 className="font-bold text-secondary text-base mb-4">📅 Create New Schedule</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Select Bus <span className="text-primary">*</span></label>
                  <select value={schedForm.busId} onChange={e=>setSchedForm({...schedForm,busId:e.target.value})} className="input-field" required>
                    <option value="">-- Choose a bus --</option>
                    {buses.map(b => <option key={b.id} value={b.id}>{b.busName} ({b.busNumber}) — {b.totalSeats} seats</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Select Route <span className="text-primary">*</span></label>
                  <select value={schedForm.routeId} onChange={e=>setSchedForm({...schedForm,routeId:e.target.value})} className="input-field" required>
                    <option value="">-- Choose a route --</option>
                    {routes.length === 0
                      ? <option disabled>No routes available — ask Admin to add routes</option>
                      : routes.map(r => (
                          <option key={r.id} value={r.id}>
                            {r.sourceCity} → {r.destinationCity} ({r.distanceKm ? r.distanceKm+"km" : "N/A"})
                          </option>
                        ))
                    }
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Journey Date <span className="text-primary">*</span></label>
                  <input type="date" value={schedForm.journeyDate}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={e=>setSchedForm({...schedForm,journeyDate:e.target.value})}
                    className="input-field" required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Base Fare (₹) <span className="text-primary">*</span></label>
                  <input type="number" value={schedForm.baseFare}
                    onChange={e=>setSchedForm({...schedForm,baseFare:e.target.value})}
                    className="input-field" placeholder="e.g. 850" min="1" required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Departure Time <span className="text-primary">*</span></label>
                  <input type="time" value={schedForm.departureTime}
                    onChange={e=>setSchedForm({...schedForm,departureTime:e.target.value})}
                    className="input-field" required />
                  {schedForm.departureTime && (
                    <p className="text-xs mt-1 font-medium text-blue-600">
                      ⏰ {(() => { const [h,m]=schedForm.departureTime.split(":"); const hr=parseInt(h); return `${hr%12||12}:${m} ${hr<12?"AM":"PM"}`; })()}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Arrival Time <span className="text-primary">*</span></label>
                  <input type="time" value={schedForm.arrivalTime}
                    onChange={e=>setSchedForm({...schedForm,arrivalTime:e.target.value})}
                    className="input-field" required />
                  {schedForm.arrivalTime && (
                    <p className={`text-xs mt-1 font-medium ${
                      schedForm.departureTime && schedForm.arrivalTime <= schedForm.departureTime
                        ? "text-orange-500" : "text-blue-600"
                    }`}>
                      ⏰ {(() => { const [h,m]=schedForm.arrivalTime.split(":"); const hr=parseInt(h); return `${hr%12||12}:${m} ${hr<12?"AM":"PM"}`; })()}
                      {schedForm.departureTime && schedForm.arrivalTime <= schedForm.departureTime
                        ? "  🌙 (Next Day — overnight journey)" : ""}
                    </p>
                  )}
                </div>
              </div>
              {schedForm.busId && schedForm.routeId && schedForm.baseFare && (
                <div className="bg-white border border-green-200 rounded-xl p-3 mb-4 text-xs text-gray-600">
                  <p className="font-semibold text-green-700 mb-1">✓ Schedule Preview</p>
                  <p>Bus: <strong>{buses.find(b=>b.id===Number(schedForm.busId))?.busName}</strong></p>
                  <p>Route: <strong>{routes.find(r=>r.id===Number(schedForm.routeId))?.sourceCity} → {routes.find(r=>r.id===Number(schedForm.routeId))?.destinationCity}</strong></p>
                  <p>Fare: <strong>₹{schedForm.baseFare}</strong> (+ 5% GST + ₹30 convenience fee at booking)</p>
                  <p className="mt-1 text-blue-600">🎯 Seats will auto-generate on submit</p>
                </div>
              )}
              <button type="submit" disabled={submitting} className="btn-primary px-8 py-2.5 text-sm">
                {submitting ? "Creating..." : "✓ Create Schedule & Generate Seats"}
              </button>
            </form>
          )}

          {schedules.length === 0 ? (
            <div className="card border-dashed border-2 border-gray-200 text-center py-14">
              <div className="text-5xl mb-3">📅</div>
              <p className="text-gray-500 font-medium">No schedules created yet</p>
              <p className="text-gray-400 text-sm mt-1">Add a schedule to make your bus available for booking</p>
            </div>
          ) : (
            <div className="space-y-3">
              {schedules.map(s => (
                <div key={s.id} className="card border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-secondary">{s.bus?.busName}</p>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {s.route?.sourceCity} → {s.route?.destinationCity} &nbsp;|&nbsp;
                        {s.journeyDate} &nbsp;|&nbsp;
                        {s.departureTime} → {s.arrivalTime}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-primary font-bold">₹{s.currentFare}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold
                        ${s.availableSeats > 5 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                        {s.availableSeats} seats left
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold
                        ${s.isCancelled ? "bg-gray-100 text-gray-500"
                          : s.isActive ? "bg-blue-100 text-blue-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {s.isCancelled ? "Cancelled" : s.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
