import axios from "axios";

const api = axios.create({
  baseURL: "/api/",
  timeout: 15000,
  withCredentials: true,
});

let accessToken = null;
let refreshPromise = null;
let sessionVersion = 0;

// Store access token in memory
export const setAccessToken = (token) => {
  sessionVersion += 1;
  accessToken = token;
  refreshPromise = null;
};

// Clear access token
export const clearAccessToken = () => {
  setAccessToken(null);
};

// Request interceptor
api.interceptors.request.use(async (config) => {
  const methods = ["post", "put", "patch", "delete"];

  // Attach CSRF token
  if (methods.includes(config.method?.toLowerCase())) {
    const response = await api.get("auth/csrf/");

    config.headers["X-CSRFToken"] =
      response.data.csrfToken;
  }

  // Attach access token to protected requests
  if (accessToken && config.requiresAuth) {
    config.headers.Authorization = `Bearer ${accessToken}`;
    config.sessionVersion = sessionVersion;
  }

  return config;
});

// Generate a new access token
export const refreshAccessToken = async () => {
  if (!refreshPromise) {
    const version = sessionVersion;

    const pending = api
      .post("auth/token/refresh/")
      .then((response) => {
        if (version !== sessionVersion) {
          throw new Error("Session changed.");
        }

        accessToken = response.data.access;

        return accessToken;
      })
      .finally(() => {
        if (refreshPromise === pending) {
          refreshPromise = null;
        }
      });

    refreshPromise = pending;
  }

  return refreshPromise;
};

// Response interceptor
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest?.requiresAuth &&
      !originalRequest._retry &&
      originalRequest.sessionVersion === sessionVersion
    ) {
      originalRequest._retry = true;

      const version = sessionVersion;

      try {
        const newToken = await refreshAccessToken();

        originalRequest.headers.Authorization =
          `Bearer ${newToken}`;

        return api(originalRequest);

      } catch (refreshError) {
        if (
          refreshError.response?.status === 401 &&
          version === sessionVersion
        ) {
          clearAccessToken();

          window.dispatchEvent(
            new Event("sessionExpired")
          );
        }

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;