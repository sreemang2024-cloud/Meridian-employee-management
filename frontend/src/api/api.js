import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ems_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      const path = window.location.pathname;
      const onPublicPage = path === "/" || path.startsWith("/login") || path.startsWith("/register");
      localStorage.removeItem("ems_token");
      localStorage.removeItem("ems_user");
      if (!onPublicPage) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export default api;

export function extractError(err, fallback = "Something went wrong. Please try again.") {
  return err?.response?.data?.error || fallback;
}
