import API from "./api";

export const searchBuses   = (source, destination, date) =>
  API.get("/buses/search", { params: { source, destination, date } });
export const getSourceCities = () => API.get("/routes/cities/source");
export const getDestCities   = () => API.get("/routes/cities/destination");
export const getSeatLayout   = (scheduleId) => API.get(`/seats/schedule/${scheduleId}`);
export const lockSeats       = (scheduleId, seatNumbers) =>
  API.post("/seats/lock", { scheduleId, seatNumbers });
