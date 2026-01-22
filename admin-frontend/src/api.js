import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api"
});

export const setAdminAuth = (username, password) => {
  const token = btoa(`${username}:${password}`);
  setAdminAuthToken(token);
};

export const setAdminAuthToken = (token) => {
  api.defaults.headers.common.Authorization = `Basic ${token}`;
  localStorage.setItem("adminAuth", JSON.stringify({ token }));
};

export const loadAdminAuth = () => {
  const stored = localStorage.getItem("adminAuth");
  if (!stored) return false;
  try {
    const { token } = JSON.parse(stored);
    if (!token) return false;
    api.defaults.headers.common.Authorization = `Basic ${token}`;
    return true;
  } catch (error) {
    return false;
  }
};

export const clearAdminAuth = () => {
  localStorage.removeItem("adminAuth");
  delete api.defaults.headers.common.Authorization;
};

export const checkAdminHealth = () => api.get("/admin/health");
export const signUp = (payload) => api.post("/auth/signup", payload);
export const signIn = (payload) => api.post("/auth/signin", payload);
export const requestPasswordReset = (payload) => api.post("/auth/forgot", payload);
export const resetPassword = (payload) => api.post("/auth/reset", payload);
export const fetchAuthEmailHint = (payload) => api.post("/auth/email-hint", payload);
export const fetchUsers = () => api.get("/admin/users");
export const updateUser = (userId, payload, isFormData = false) =>
  api.put(`/admin/users/${userId}`, payload, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined
  });
export const deleteUser = (userId) => api.delete(`/admin/users/${userId}`);
export const fetchAuditLogs = () => api.get("/admin/audit");
export const fetchAttendanceStats = () => api.get("/attendance/stats");
export const fetchAdminJobs = () => api.get("/admin/jobs");
export const createAdminJob = (payload) => api.post("/admin/jobs", payload);
export const deleteAdminJob = (jobId) => api.delete(`/admin/jobs/${jobId}`);
export const fetchAdminJobsSummary = () => api.get("/admin/jobs/summary");
export const fetchAdminSettings = () => api.get("/admin/settings");
export const updateAdminSettings = (payload) => api.put("/admin/settings", payload);
export const fetchAttendanceSummary = () => api.get("/admin/attendance/summary");
export const fetchUserAttendanceSummary = (userId) =>
  api.get(`/admin/users/${userId}/attendance/summary`);
export const fetchAttendanceDaily = () => api.get("/admin/attendance/daily");
export const resetAttendance = () => api.post("/admin/attendance/reset");
export const resetUserAttendance = (userId) =>
  api.post(`/admin/users/${userId}/attendance/reset`);
export const updateAttendanceAdjustments = (userId, payload) =>
  api.put(`/admin/users/${userId}/attendance/adjustments`, payload);

export default api;
