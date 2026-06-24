import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname.startsWith(path);

  const navLink = (to, label) => (
    <Link to={to}
      className={`text-sm font-medium transition-colors hover:text-primary
        ${isActive(to) ? "text-primary font-semibold" : "text-gray-600"}`}
      onClick={() => setOpen(false)}>
      {label}
    </Link>
  );

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center text-white text-lg">🚌</div>
          <span className="font-bold text-xl text-secondary hidden sm:block">
            AK <span className="text-primary">Travel</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6">
          {navLink("/", "Home")}
          {isAuthenticated() && user?.role === "ROLE_USER"     && navLink("/my-bookings", "My Bookings")}
          {isAuthenticated() && user?.role === "ROLE_ADMIN"    && navLink("/admin/dashboard", "Admin Dashboard")}
          {isAuthenticated() && user?.role === "ROLE_OPERATOR" && navLink("/operator/dashboard", "Operator Panel")}
        </div>

        {/* Auth section */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated() ? (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-700">{user?.fullName}</p>
                <p className="text-xs text-gray-400">{user?.role?.replace("ROLE_","")}</p>
              </div>
              <button onClick={logout}
                className="text-sm border border-gray-300 text-gray-600 px-4 py-1.5 rounded-lg hover:border-primary hover:text-primary transition-all">
                Logout
              </button>
            </div>
          ) : (
            <>
              <Link to="/login"    className="text-sm font-medium text-primary hover:underline">Login</Link>
              <Link to="/register" className="bg-primary text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-dark transition-all">Register</Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button onClick={() => setOpen(!open)} className="md:hidden text-gray-600 text-2xl">
          {open ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 pb-4 space-y-2">
          {navLink("/", "Home")}
          {isAuthenticated() && user?.role === "ROLE_USER"     && navLink("/my-bookings", "My Bookings")}
          {isAuthenticated() && user?.role === "ROLE_ADMIN"    && navLink("/admin/dashboard", "Admin Dashboard")}
          {isAuthenticated() && user?.role === "ROLE_OPERATOR" && navLink("/operator/dashboard", "Operator Panel")}
          {!isAuthenticated() ? (
            <>
              <Link to="/login"             className="block py-2 text-primary font-medium" onClick={() => setOpen(false)}>Login</Link>
              <Link to="/register"          className="block py-2 text-primary font-medium" onClick={() => setOpen(false)}>Register (Passenger)</Link>
              <Link to="/register/operator" className="block py-2 text-secondary font-medium" onClick={() => setOpen(false)}>Register (Operator)</Link>
            </>
          ) : (
            <button onClick={logout} className="block w-full text-left py-2 text-red-500 font-medium">Logout</button>
          )}
        </div>
      )}
    </nav>
  );
}
