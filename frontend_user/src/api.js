import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api"
});

export const setUserAuth = (username, password) => {
  const token = btoa(`${username}:${password}`);
  setUserAuthToken(token);
};

export const setUserAuthToken = (token) => {
  api.defaults.headers.common.Authorization = `Basic ${token}`;
  localStorage.setItem("userAuth", JSON.stringify({ token }));
};

export const loadUserAuth = () => {
  const stored = localStorage.getItem("userAuth");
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

export const clearUserAuth = () => {
  localStorage.removeItem("userAuth");
  delete api.defaults.headers.common.Authorization;
};

export const registerFace = (payload, isFormData = false) =>
  api.post("/register", payload, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined
  });

export const verifyFace = (payload, isFormData = false) =>
  api.post("/verify", payload, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined
  });

export const loginUser = (payload) => api.post("/login", payload);

export const signUp = (payload) => api.post("/auth/signup", payload);
export const signIn = (payload) => api.post("/auth/signin", payload);
export const requestPasswordReset = (payload) => api.post("/auth/forgot", payload);
export const resetPassword = (payload) => api.post("/auth/reset", payload);
export const fetchAuthEmailHint = (payload) => api.post("/auth/email-hint", payload);

export const fetchUserProfile = () => api.get("/user/profile");
export const updateProfileImage = (payload, isFormData = false) =>
  api.put("/user/profile/image", payload, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined
  });
export const updateUserProfile = (payload) => api.put("/user/profile", payload);
export const updateUserPassword = (payload) => api.put("/user/password", payload);

export const attendanceCheckin = (payload, isFormData = false) =>
  api.post("/attendance/checkin", payload, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined
  });

export const attendanceCheckout = (payload, isFormData = false) =>
  api.post("/attendance/checkout", payload, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined
  });

export const checkAdminAccess = (username, password) =>
  api.get("/admin/health", {
    headers: {
      Authorization: `Basic ${btoa(`${username}:${password}`)}`
    }
  });

export const fetchJobs = () => api.get("/jobs");

export default api;
