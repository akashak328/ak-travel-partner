import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./index.css";

import { AuthProvider }    from "./context/AuthContext";
import { BookingProvider } from "./context/BookingContext";
import ProtectedRoute      from "./components/common/ProtectedRoute";
import Navbar              from "./components/common/Navbar";
import Footer              from "./components/common/Footer";

import HomePage                from "./pages/HomePage";
import LoginPage               from "./pages/auth/LoginPage";
import RegisterPage            from "./pages/auth/RegisterPage";
import RegisterOperatorPage    from "./pages/auth/RegisterOperatorPage";
import SearchResultsPage       from "./pages/passenger/SearchResultsPage";
import SeatSelectionPage       from "./pages/passenger/SeatSelectionPage";
import CheckoutPage            from "./pages/passenger/CheckoutPage";
import BookingConfirmationPage from "./pages/passenger/BookingConfirmationPage";
import MyBookingsPage          from "./pages/passenger/MyBookingsPage";
import AdminDashboard          from "./pages/admin/AdminDashboard";
import OperatorDashboard       from "./pages/operator/OperatorDashboard";

function Layout({ children }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <BrowserRouter>
          <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
          <Routes>
            {/* Public */}
            <Route path="/"                  element={<Layout><HomePage /></Layout>} />
            <Route path="/login"             element={<LoginPage />} />
            <Route path="/register"          element={<RegisterPage />} />
            <Route path="/register/operator" element={<RegisterOperatorPage />} />
            <Route path="/search"            element={<Layout><SearchResultsPage /></Layout>} />

            {/* Passenger */}
            <Route path="/seat-selection/:scheduleId" element={
              <ProtectedRoute><Layout><SeatSelectionPage /></Layout></ProtectedRoute>} />
            <Route path="/checkout" element={
              <ProtectedRoute><Layout><CheckoutPage /></Layout></ProtectedRoute>} />
            <Route path="/booking-confirmation/:id" element={
              <ProtectedRoute><Layout><BookingConfirmationPage /></Layout></ProtectedRoute>} />
            <Route path="/booking/:id" element={
              <ProtectedRoute><Layout><BookingConfirmationPage /></Layout></ProtectedRoute>} />
            <Route path="/my-bookings" element={
              <ProtectedRoute><Layout><MyBookingsPage /></Layout></ProtectedRoute>} />

            {/* Admin */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute role="ROLE_ADMIN">
                <Layout><AdminDashboard /></Layout>
              </ProtectedRoute>} />

            {/* Operator */}
            <Route path="/operator/dashboard" element={
              <ProtectedRoute role="ROLE_OPERATOR">
                <Layout><OperatorDashboard /></Layout>
              </ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </BrowserRouter>
      </BookingProvider>
    </AuthProvider>
  );
}
