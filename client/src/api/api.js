// api/api.js: one Axios instance for the whole app
import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
// Uploaded files are served by Express at /uploads, outside /api
export const FILE_BASE = API_URL.replace(/\/api\/?$/, "");

const api = axios.create({ baseURL: API_URL, timeout: 15000 });

// REQUEST interceptor: add the login token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// RESPONSE interceptor: a 401 on a normal call means the token expired → log out
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isAuthCall = err.config?.url?.startsWith("/auth"); // wrong password is also 401
    if (err.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// Turn any Axios error into one friendly sentence for the screen
export const errorMessage = (err, fallback = "Something went wrong") => {
  if (err.response) return err.response.data?.message || fallback; // server replied 4xx/5xx
  if (err.request) return "Cannot reach the server. Is it running?"; // no reply at all
  return fallback; // a bug before the request was sent
};

export default api;
