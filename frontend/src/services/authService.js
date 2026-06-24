import API from "./api";

export const register         = (data) => API.post("/auth/register", data);
export const registerOperator = (data) => API.post("/auth/register/operator", data);
export const login            = (data) => API.post("/auth/login", data);
