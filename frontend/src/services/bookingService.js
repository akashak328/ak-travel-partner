import API from "./api";

export const createBooking  = (data)      => API.post("/bookings", data);
export const getMyBookings  = ()          => API.get("/bookings/my");
export const getBookingById = (id)        => API.get(`/bookings/${id}`);
export const getByPnr       = (pnr)       => API.get(`/bookings/pnr/${pnr}`);
export const cancelBooking  = (id, data)  => API.put(`/bookings/${id}/cancel`, data);
