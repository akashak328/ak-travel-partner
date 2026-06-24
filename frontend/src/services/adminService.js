import API from "./api";

export const getDashboard       = ()       => API.get("/admin/dashboard");
export const getPendingOperators= ()       => API.get("/admin/operators/pending");
export const approveOperator    = (id)     => API.put(`/admin/operators/${id}/approve`);
export const rejectOperator     = (id, r)  => API.put(`/admin/operators/${id}/reject`, null, { params: { reason: r } });
