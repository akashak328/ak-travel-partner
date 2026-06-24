import { format, parseISO } from "date-fns";

export const formatDate = (date) => {
  if (!date) return "";
  try { return format(typeof date === "string" ? parseISO(date) : date, "dd MMM yyyy"); }
  catch { return date; }
};

export const formatTime = (time) => {
  if (!time) return "";
  if (typeof time === "string" && time.length === 5) return time;
  const parts = time.split(":");
  const h = parseInt(parts[0]);
  const m = parts[1];
  return `${h % 12 || 12}:${m} ${h < 12 ? "AM" : "PM"}`;
};

export const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 }).format(amount || 0);

export const calcDuration = (dep, arr) => {
  if (!dep || !arr) return "";
  const [dh, dm] = dep.split(":").map(Number);
  const [ah, am] = arr.split(":").map(Number);
  let mins = (ah * 60 + am) - (dh * 60 + dm);
  if (mins < 0) mins += 24 * 60;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
};

export const getBusTypeLabel = (type) => ({
  SEATER:"Seater", SLEEPER:"Sleeper", SEMI_SLEEPER:"Semi-Sleeper",
  AC_SEATER:"AC Seater", AC_SLEEPER:"AC Sleeper", VOLVO:"Volvo", LUXURY:"Luxury"
}[type] || type);

export const getStatusColor = (status) => ({
  CONFIRMED:"text-green-700 bg-green-100",
  PENDING:"text-yellow-700 bg-yellow-100",
  CANCELLED:"text-red-700 bg-red-100",
  COMPLETED:"text-blue-700 bg-blue-100",
  FAILED:"text-gray-700 bg-gray-100"
}[status] || "text-gray-700 bg-gray-100");
