import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login as loginApi } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";

const DEMO = {
  admin:    { email: "admin@aktravelpartner.com",    password: "Admin@1234",    label: "Admin" },
  operator: { email: "operator@aktravelpartner.com", password: "Operator@1234", label: "Operator" },
  user:     { email: "user@aktravelpartner.com",     password: "User@1234",     label: "Passenger" },
};

export default function LoginPage() {
  const [form, setForm]       = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [activeRole, setActiveRole] = useState(null);
  const { login }             = useAuth();
  const navigate              = useNavigate();

  const fillDemo = (role) => {
    setActiveRole(role);
    setForm({ email: DEMO[role].email, password: DEMO[role].password });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginApi(form);
      const d   = res.data.data;
      login(
        { userId: d.userId, fullName: d.fullName, email: d.email, role: d.role },
        d.accessToken, d.refreshToken
      );
      toast.success(`Welcome, ${d.fullName}!`);
      if      (d.role === "ROLE_ADMIN")    navigate("/admin/dashboard");
      else if (d.role === "ROLE_OPERATOR") navigate("/operator/dashboard");
      else                                 navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed. Check credentials.");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary to-primary flex items-center justify-center px-4 py-10">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">

        {/* Logo */}
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🚌</div>
          <h1 className="text-2xl font-bold text-secondary">Welcome Back</h1>
          <p className="text-gray-400 text-sm mt-1">Login to AK Travel Partner</p>
        </div>

        {/* Demo Quick-fill Buttons */}
        <div className="mb-5">
          <p className="text-xs text-gray-400 mb-2 text-center font-medium uppercase tracking-wide">Quick Login (Demo)</p>
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(DEMO).map(([key, val]) => (
              <button
                key={key}
                type="button"
                onClick={() => fillDemo(key)}
                className={`py-2 rounded-lg text-xs font-semibold border-2 transition-all
                  ${activeRole === key
                    ? "bg-secondary text-white border-secondary"
                    : "border-gray-200 text-gray-600 hover:border-secondary hover:text-secondary"}`}
              >
                {key === "admin" ? "🔧" : key === "operator" ? "🚌" : "👤"} {val.label}
              </button>
            ))}
          </div>
          {activeRole && (
            <p className="text-xs text-center text-green-600 mt-2 font-medium">
              ✓ {DEMO[activeRole].label} credentials filled — click Login
            </p>
          )}
        </div>

        <div className="flex items-center gap-3 mb-5">
          <hr className="flex-1 border-gray-200" />
          <span className="text-xs text-gray-400">or enter manually</span>
          <hr className="flex-1 border-gray-200" />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={e => { setForm({...form, email: e.target.value}); setActiveRole(null); }}
              className="input-field"
              placeholder="you@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={form.password}
              onChange={e => { setForm({...form, password: e.target.value}); setActiveRole(null); }}
              className="input-field"
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm">
            {loading ? "Logging in..." : "Login →"}
          </button>
        </form>

        <div className="mt-5 space-y-2 text-center text-sm text-gray-500">
          <p>New passenger? <Link to="/register" className="text-primary font-semibold hover:underline">Register here</Link></p>
          <p>Bus operator? <Link to="/register/operator" className="text-secondary font-semibold hover:underline">Register your company</Link></p>
        </div>
      </div>
    </div>
  );
}
