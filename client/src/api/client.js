import axios from "axios";

const api = axios.create({
  // Production (Render): same origin, e.g. https://app.onrender.com/api
  // Local dev: set VITE_API_URL=http://localhost:5000/api in client/.env
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

// Attach JWT to every request (Phase 4)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on expired/invalid token
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && window.location.pathname !== "/login") {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;
