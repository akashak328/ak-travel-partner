import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-secondary text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🚌</span>
            <span className="font-bold text-xl">AK Travel Partner</span>
          </div>
          <p className="text-gray-300 text-sm leading-relaxed">
            India's trusted bus booking platform. Book tickets safely and conveniently.
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-accent">Quick Links</h4>
          <ul className="space-y-2 text-sm text-gray-300">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            <li><Link to="/my-bookings" className="hover:text-white">My Bookings</Link></li>
            <li><Link to="/login" className="hover:text-white">Login</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-accent">Support</h4>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>support@aktravelpartner.com</li>
            <li>+91 1800-000-0000 (Toll Free)</li>
            <li>Mon - Sat, 9 AM - 9 PM</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-accent">Cancellation Policy</h4>
          <ul className="space-y-1 text-sm text-gray-300">
            <li>✅ 72+ hrs before: 90% refund</li>
            <li>✅ 48-72 hrs: 75% refund</li>
            <li>⚠️ 24-48 hrs: 50% refund</li>
            <li>⚠️ 4-24 hrs: 25% refund</li>
            <li>❌ &lt; 4 hrs: No refund</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-600 text-center py-4 text-sm text-gray-400">
        © 2026 AK Travel Partner. All rights reserved. | Built by Akash A K
      </div>
    </footer>
  );
}
