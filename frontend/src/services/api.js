import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export const TOKEN_STORAGE_KEY = "stagepass_token";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach the JWT token to every outgoing API request.
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Convert FastAPI / Pydantic error payloads into a single readable message.
 */
export function extractErrorMessage(error, fallback = "Something went wrong.") {
  const detail = error?.response?.data?.detail;
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  if (Array.isArray(detail) && detail.length > 0) {
    return detail
      .map((item) => item?.msg || "Invalid input")
      .join(" • ");
  }
  return error?.message || fallback;
}

export const authApi = {
  register: (payload) => apiClient.post("/api/auth/register", payload),
  login: (payload) => apiClient.post("/api/auth/login", payload),
  me: () => apiClient.get("/api/auth/me"),
};

export const eventsApi = {
  list: (includePast = false) =>
    apiClient.get("/api/events", {
      params: includePast ? { include_past: true } : undefined,
    }),
  search: (params) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, value]) => value !== "" && value !== null && value !== undefined
      )
    );
    return apiClient.get("/api/events/search", { params: cleanParams });
  },
  getById: (eventId) => apiClient.get(`/api/events/${eventId}`),
  create: (payload) => apiClient.post("/api/events", payload),
  update: (eventId, payload) => apiClient.put(`/api/events/${eventId}`, payload),
  remove: (eventId) => apiClient.delete(`/api/events/${eventId}`),
  addSeats: (eventId, seats) =>
    apiClient.post(`/api/events/${eventId}/add-seats`, { seats }),
};

export const bookingsApi = {
  book: (eventId, tickets) =>
    apiClient.post(`/api/events/${eventId}/book`, { tickets }),
  myBookings: () => apiClient.get("/api/bookings/me"),
  cancel: (bookingId) => apiClient.post(`/api/bookings/${bookingId}/cancel`),
};

