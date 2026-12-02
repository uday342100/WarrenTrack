import axios from "axios";

// Dynamically resolve API base URL:
// 1. If configured with an external HTTPS URL (production deployment e.g. Render/Railway), use it.
// 2. If browsing locally via localhost or 127.0.0.1, always connect to http://localhost:5000/api.
// 3. If browsing via local network IP (e.g. mobile device on LAN), dynamically use that IP on port 5000.
// 4. Fallback to default http://localhost:5000/api.
const resolveApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_BASE_URL;

  if (typeof window !== "undefined" && window.location?.hostname) {
    const { hostname } = window.location;
    const isLocalhost = hostname === "localhost" || hostname === "127.0.0.1";

    // In production or when an explicit HTTPS URL is provided, honor it
    if (envUrl && typeof envUrl === "string" && envUrl.trim().startsWith("https://")) {
      const clean = envUrl.trim().replace(/\/+$/, "");
      return clean.endsWith("/api") ? clean : `${clean}/api`;
    }

    // During Vite dev server, use the built-in /api proxy -> http://localhost:5000
    // This works seamlessly across localhost, 127.0.0.1, and LAN/virtual adapter IPs
    if (import.meta.env.DEV) {
      return "/api";
    }

    // Always prefer localhost:5000 when running on localhost to avoid stale LAN IPs
    if (isLocalhost) {
      return "http://localhost:5000/api";
    }

    // For LAN devices (phones, tablets, other machines), match the current host on port 5000
    return `http://${hostname}:5000/api`;
  }

  if (envUrl && typeof envUrl === "string" && envUrl.trim() !== "") {
    const clean = envUrl.trim().replace(/\/+$/, "");
    return clean.endsWith("/api") ? clean : `${clean}/api`;
  }

  return "http://localhost:5000/api";
};

const API_BASE_URL = resolveApiBaseUrl();

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30s for AI image / text extraction calls
  headers: {
    "Content-Type": "application/json",
  },
});

let authTokenGetter = null;

export function setAuthTokenGetter(getter) {
  authTokenGetter = typeof getter === "function" ? getter : null;
}

// Attach Clerk session JWT automatically when available
apiClient.interceptors.request.use(async (config) => {
  if (authTokenGetter) {
    try {
      const token = await authTokenGetter();
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Proceed without token if session retrieval fails transiently
    }
  }
  return config;
});

// Response interceptor to handle errors cleanly
apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    let errorMessage = "An unexpected error occurred";
    let details = null;

    if (error.response) {
      if (error.response.data && error.response.data.error) {
        errorMessage = error.response.data.error.message || errorMessage;
        details = error.response.data.error.details || null;
      } else if (error.response.data && error.response.data.message) {
        errorMessage = error.response.data.message;
      } else {
        errorMessage = `Request failed with status code ${error.response.status}`;
      }
    } else if (error.request) {
      errorMessage = `Cannot connect to WarrenTrack backend server. Please verify it is reachable at ${API_BASE_URL}.`;
    } else {
      errorMessage = error.message;
    }

    const customError = new Error(errorMessage);
    customError.status = error.response ? error.response.status : 500;
    customError.details = details;
    return Promise.reject(customError);
  }
);

export default apiClient;
