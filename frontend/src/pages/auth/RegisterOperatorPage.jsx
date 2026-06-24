import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";

export default function RegisterOperatorPage() {
  const [form, setForm] = useState({
    companyName:"", email:"", phone:"", password:"", confirm:"",
    contactPersonName:"", gstNumber:"", panNumber:"", address:""
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error("Passwords do not match");
    if (form.password.length < 8)       return toast.error("Password must be at least 8 characters");
    setLoading(true);
    try {
      const res = await API.post("/auth/register/operator", {
        companyName: form.companyName, email: form.email, phone: form.phone,
        password: form.password, contactPersonName: form.contactPersonName,
        gstNumber: form.gstNumber, panNumber: form.panNumber, address: form.address
      });
      const d = res.data.data;
      login(
        { userId: d.userId, fullName: d.fullName, email: d.email, role: d.role },
        d.accessToken, d.refreshToken
      );
      toast.success("Registration submitted! Admin will approve your account.");
      navigate("/operator/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary to-primary py-10 px-4">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🚌</div>
          <h1 className="text-2xl font-bold text-secondary">Register as Bus Operator</h1>
          <p className="text-gray-400 text-sm mt-1">Submit your company details — Admin will approve within 24 hrs</p>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-6 text-xs text-yellow-800">
          ⚠️ After registration, your account will be in <strong>PENDING</strong> state. You can login but must wait for Admin approval before adding buses.
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Company Info */}
          <div>
            <p className="text-sm font-semibold text-secondary mb-3 border-b pb-1">🏢 Company Information</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Company Name <span className="text-primary">*</span>
                </label>
                <input
                  type="text"
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Karthik Travels Pvt Ltd"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Contact Person Name <span className="text-primary">*</span>
                </label>
                <input
                  type="text"
                  name="contactPersonName"
                  value={form.contactPersonName}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Your full name"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">GST Number</label>
                <input
                  type="text"
                  name="gstNumber"
                  value={form.gstNumber}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="33AABCK1234F1Z5"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">PAN Number</label>
                <input
                  type="text"
                  name="panNumber"
                  value={form.panNumber}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="AABCK1234F"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-xs font-medium text-gray-600 mb-1">Company Address</label>
              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                rows={2}
                className="input-field resize-none"
                placeholder="Full registered address"
              />
            </div>
          </div>

          {/* Login Credentials */}
          <div>
            <p className="text-sm font-semibold text-secondary mb-3 border-b pb-1">🔐 Login Credentials</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Email Address <span className="text-primary">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="company@example.com"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Phone Number <span className="text-primary">*</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="10-digit mobile"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Password <span className="text-primary">*</span>
                </label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Min. 8 chars"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Confirm Password <span className="text-primary">*</span>
                </label>
                <input
                  type="password"
                  name="confirm"
                  value={form.confirm}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Repeat password"
                  required
                />
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? "Submitting..." : "Submit Operator Registration →"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-5">
          Already registered? <Link to="/login" className="text-primary font-semibold hover:underline">Login here</Link>
        </p>
      </div>
    </div>
  );
}
