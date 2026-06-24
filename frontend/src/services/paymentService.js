import API from "./api";

export const initiatePayment = (bookingId, paymentMethod) =>
  API.post("/payments/initiate", null, { params: { bookingId, paymentMethod } });
export const verifyPayment = (data) => API.post("/payments/verify", data);
