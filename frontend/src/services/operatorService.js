import API from "./api";

export const addBus         = (data) => API.post("/operator/buses", data);
export const getMyBuses     = ()     => API.get("/operator/buses");
export const addSchedule    = (data) => API.post("/operator/schedules", data);
export const getMySchedules = ()     => API.get("/operator/schedules");
