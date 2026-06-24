/**
 * formatTime — handles LocalTime from Spring Boot in both forms:
 *   Array  : [7, 30, 0]    (old default Jackson behavior)
 *   String : "07:30:00"    (correct, after JavaTimeModule fix)
 */
export const formatTime = (time) => {
  if (!time && time !== 0) return "";

  let hour = 0;
  let minute = 0;

  if (Array.isArray(time)) {
    // Jackson serialized as [hour, minute] or [hour, minute, second]
    hour   = parseInt(time[0]) || 0;
    minute = parseInt(time[1]) || 0;
  } else if (typeof time === "string") {
    const parts = time.split(":");
    hour   = parseInt(parts[0]) || 0;
    minute = parseInt(parts[1]) || 0;
  } else if (typeof time === "object") {
    // Safety fallback for unexpected object shapes
    hour   = time.hour   ?? 0;
    minute = time.minute ?? 0;
  }

  const h12  = hour % 12 || 12;
  const ampm = hour < 12 ? "AM" : "PM";
  const mm   = String(minute).padStart(2, "0");
  return `${h12}:${mm} ${ampm}`;
};

export const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  }).format(amount);

export const formatDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric"
  });
};

export const getDurationText = (minutes) => {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m > 0 ? m + "m" : ""}` : `${m}m`;
};

/**
 * calcDuration — given two "HH:mm:ss" time strings,
 * return a duration label that handles overnight journeys.
 * e.g. "21:00:00" → "06:00:00" = "9h" (next day arrival)
 */
export const calcDuration = (departureTime, arrivalTime) => {
  if (!departureTime || !arrivalTime) return "";
  const toMins = (t) => {
    const parts = Array.isArray(t) ? t : t.split(":");
    return parseInt(parts[0]) * 60 + parseInt(parts[1]);
  };
  let diff = toMins(arrivalTime) - toMins(departureTime);
  if (diff <= 0) diff += 24 * 60; // overnight — add 24 hrs
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  return h > 0 ? `${h}h ${m > 0 ? m + "m" : ""}`.trim() : `${m}m`;
};
