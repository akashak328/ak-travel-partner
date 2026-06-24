import React, { useEffect, useState } from "react";
import { getDashboard, getPendingOperators, approveOperator, rejectOperator } from "../../services/adminService";
import Spinner from "../../components/common/Spinner";
import { formatCurrency } from "../../utils/formatters";
import { toast } from "react-toastify";

export default function AdminDashboard() {
  const [stats, setStats]       = useState(null);
  const [operators, setOperators] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [tab, setTab]           = useState("overview");

  useEffect(() => {
    Promise.all([getDashboard(), getPendingOperators()])
      .then(([s, o]) => { setStats(s.data.data); setOperators(o.data.data || []); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleApprove = async (id, companyName) => {
    if (!window.confirm(`Approve "${companyName}"? They will be able to add buses immediately.`)) return;
    try {
      await approveOperator(id);
      setOperators(prev => prev.filter(o => o.id !== id));
      toast.success("Operator approved successfully!");
    } catch (err) { toast.error(err.response?.data?.message || "Approval failed"); }
  };

  const handleReject = async (id, companyName) => {
    const reason = prompt(`Reject "${companyName}"? Enter rejection reason:`);
    if (!reason || reason.trim() === "") return;
    try {
      await rejectOperator(id, reason);
      setOperators(prev => prev.filter(o => o.id !== id));
      toast.success("Operator rejected.");
    } catch (err) { toast.error(err.response?.data?.message || "Rejection failed"); }
  };

  if (loading) return <Spinner size="lg" />;

  const cards = [
    { label: "Total Users",     value: stats?.totalUsers,       icon: "👥", color: "bg-blue-50 border-blue-200"   },
    { label: "Operators",       value: stats?.totalOperators,   icon: "🏢", color: "bg-purple-50 border-purple-200"},
    { label: "Total Buses",     value: stats?.totalBuses,       icon: "🚌", color: "bg-yellow-50 border-yellow-200"},
    { label: "Routes",          value: stats?.totalRoutes,      icon: "🗺️",  color: "bg-green-50 border-green-200"  },
    { label: "Total Bookings",  value: stats?.totalBookings,    icon: "🎫", color: "bg-red-50 border-red-200"      },
    { label: "Today Bookings",  value: stats?.todayBookings,    icon: "📅", color: "bg-cyan-50 border-cyan-200"   },
    { label: "Revenue",         value: formatCurrency(stats?.totalRevenue || 0), icon: "💰", color: "bg-emerald-50 border-emerald-200"},
    { label: "Pending Approvals",value: stats?.pendingOperatorApprovals, icon: "⏳", color: "bg-orange-50 border-orange-200"},
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-secondary">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">AK Travel Partner — Platform Overview</p>
        </div>
        <span className="bg-primary text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest">Admin</span>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b">
        {[["overview","📊 Overview"],["operators","🏢 Pending Operators"]].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-5 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 transition-all
              ${tab === key ? "border-primary text-primary" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cards.map(c => (
            <div key={c.label} className={`card border ${c.color} hover:shadow-md transition-shadow`}>
              <div className="text-3xl mb-2">{c.icon}</div>
              <p className="text-2xl font-extrabold text-secondary">{c.value ?? "—"}</p>
              <p className="text-gray-500 text-sm mt-1">{c.label}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "operators" && (
        <div>
          {operators.length === 0 ? (
            <div className="card text-center py-12">
              <div className="text-5xl mb-3">✅</div>
              <h3 className="text-lg font-bold text-secondary">No pending approvals</h3>
            </div>
          ) : (
            <div className="space-y-4">
              {operators.map(op => (
                <div key={op.id} className="card border border-orange-100 bg-orange-50/30">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-secondary text-lg">{op.companyName}</h3>
                      <p className="text-sm text-gray-600">{op.email} | {op.phone}</p>
                      <p className="text-sm text-gray-500">Contact: {op.contactPersonName}</p>
                      {op.gstNumber && <p className="text-xs text-gray-400 mt-1">GST: {op.gstNumber}</p>}
                    </div>
                    <div className="flex gap-3">
                      <button onClick={() => handleApprove(op.id, op.companyName)}
                        className="bg-green-600 text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-green-700 transition-colors">
                        ✓ Approve
                      </button>
                      <button onClick={() => handleReject(op.id, op.companyName)}
                        className="bg-red-50 border border-red-300 text-red-600 text-sm font-semibold px-5 py-2 rounded-lg hover:bg-red-100 transition-colors">
                        ✗ Reject
                      </button>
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
