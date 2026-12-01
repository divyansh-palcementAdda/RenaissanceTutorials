import axios from 'axios';
import { API_BASE_URL, API_ROUTES } from '../routes/apiRoutes';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Storage keys
 */
const SESSION_TOKEN_KEY = 'accessToken';
const SESSION_REFRESH_KEY = 'refreshToken';
const SESSION_DATA_KEY = 'admin_session';
const LEGACY_AUTH_KEY = 'admin_auth';

/**
 * Helper to retrieve access token from sessionStorage or localStorage
 */
export function getTokenFromSession() {
  try {
    const directToken = sessionStorage.getItem(SESSION_TOKEN_KEY) || localStorage.getItem(SESSION_TOKEN_KEY);
    if (directToken) return directToken;

    const sessionDataStr = sessionStorage.getItem(SESSION_DATA_KEY) || localStorage.getItem(SESSION_DATA_KEY);
    if (sessionDataStr) {
      const parsed = JSON.parse(sessionDataStr);
      if (parsed?.accessToken) return parsed.accessToken;
    }

    const legacyData = localStorage.getItem(LEGACY_AUTH_KEY);
    if (legacyData) {
      const parsed = JSON.parse(legacyData);
      if (parsed?.token) return parsed.token;
    }
  } catch {
    // ignore parse error
  }
  return null;
}

/**
 * Helper to retrieve refresh token from sessionStorage or localStorage
 */
export function getRefreshTokenFromSession() {
  try {
    const directRefresh = sessionStorage.getItem(SESSION_REFRESH_KEY) || localStorage.getItem(SESSION_REFRESH_KEY);
    if (directRefresh) return directRefresh;

    const sessionDataStr = sessionStorage.getItem(SESSION_DATA_KEY) || localStorage.getItem(SESSION_DATA_KEY);
    if (sessionDataStr) {
      const parsed = JSON.parse(sessionDataStr);
      if (parsed?.refreshToken) return parsed.refreshToken;
    }
  } catch {
    // ignore parse error
  }
  return null;
}

/**
 * Helper to save refreshed tokens and user data back to session & local storage
 */
export function saveSessionTokens(authData) {
  if (!authData) return;

  const accessToken = authData.accessToken || '';
  const refreshToken = authData.refreshToken || '';

  if (accessToken) {
    sessionStorage.setItem(SESSION_TOKEN_KEY, accessToken);
    localStorage.setItem(SESSION_TOKEN_KEY, accessToken);
  }

  if (refreshToken) {
    sessionStorage.setItem(SESSION_REFRESH_KEY, refreshToken);
    localStorage.setItem(SESSION_REFRESH_KEY, refreshToken);
  }

  // Update admin_session payload if exists
  try {
    const rawSession = sessionStorage.getItem(SESSION_DATA_KEY) || localStorage.getItem(SESSION_DATA_KEY);
    let sessionObj = rawSession ? JSON.parse(rawSession) : {};
    sessionObj = {
      ...sessionObj,
      ...authData,
      accessToken: accessToken || sessionObj.accessToken,
      refreshToken: refreshToken || sessionObj.refreshToken,
      storedAt: Date.now(),
    };
    sessionStorage.setItem(SESSION_DATA_KEY, JSON.stringify(sessionObj));
    localStorage.setItem(SESSION_DATA_KEY, JSON.stringify(sessionObj));

    // Update legacy admin_auth token
    const legacy = localStorage.getItem(LEGACY_AUTH_KEY);
    if (legacy) {
      const parsedLegacy = JSON.parse(legacy);
      parsedLegacy.token = accessToken;
      localStorage.setItem(LEGACY_AUTH_KEY, JSON.stringify(parsedLegacy));
    }
  } catch (err) {
    console.error('Failed saving session tokens:', err);
  }
}

/**
 * Clear all authentication records from storage
 */
export function clearSessionData() {
  const keys = [
    SESSION_TOKEN_KEY,
    SESSION_REFRESH_KEY,
    SESSION_DATA_KEY,
    LEGACY_AUTH_KEY,
    'tokenType',
    'user',
    'roles',
    'permissions',
  ];
  keys.forEach((key) => {
    sessionStorage.removeItem(key);
    localStorage.removeItem(key);
  });
}

/**
 * Call API Logout endpoint: POST /api/v1/auth/logout
 * Header: Authorization: Bearer <accessToken>
 */
export async function logoutApi() {
  const token = getTokenFromSession();
  try {
    if (token) {
      await axios.post(
        `${API_BASE_URL}/auth/logout`,
        {},
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          timeout: 8000,
        }
      );
    }
  } catch (err) {
    console.warn('API logout endpoint error:', err.message);
  } finally {
    clearSessionData();
  }
}

// ── Concurrent Refresh Token Handling ──────────────────────────────────────────
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// ── Request Interceptor: Attach Bearer Token ──────────────────────────────────
axiosInstance.interceptors.request.use(
  (config) => {
    const token = getTokenFromSession();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor: 401 Auto Refresh Token & Error Normalization ────────
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;

    // Normalize error message
    const errorMessage =
      error?.response?.data?.message ||
      error?.message ||
      'An unexpected error occurred. Please try again.';

    // Check for 401 Unauthorized
    if (error?.response?.status === 401 && originalRequest) {
      const isAuthUrl =
        originalRequest.url?.includes('/auth/login') ||
        originalRequest.url?.includes('/auth/refresh-token') ||
        originalRequest.url?.includes('/auth/logout');

      // Do not attempt refresh on auth login, refresh-token, or logout endpoints
      if (isAuthUrl) {
        return Promise.reject(new Error(errorMessage));
      }

      // If this request already attempted a retry, fail and redirect
      if (originalRequest._retry) {
        clearSessionData();
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
        return Promise.reject(new Error(errorMessage));
      }

      const refreshToken = getRefreshTokenFromSession();

      // If no refresh token available, session is expired
      if (!refreshToken) {
        clearSessionData();
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
        return Promise.reject(new Error('Session expired. Please log in again.'));
      }

      // If a refresh call is already in progress, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return axiosInstance(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Call POST /api/v1/auth/refresh-token
        const refreshResponse = await axios.post(
          `${API_BASE_URL}/auth/refresh-token`,
          { refreshToken },
          {
            headers: {
              'Content-Type': 'application/json',
            },
            timeout: 10000,
          }
        );

        const resData = refreshResponse.data?.data || refreshResponse.data;
        const newAccessToken = resData?.accessToken;
        const newRefreshToken = resData?.refreshToken || refreshToken;

        if (newAccessToken) {
          saveSessionTokens({
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
            ...resData,
          });

          // Update default authorization for future requests
          axiosInstance.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

          processQueue(null, newAccessToken);
          return axiosInstance(originalRequest);
        } else {
          throw new Error('New access token not received from refresh endpoint');
        }
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearSessionData();
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
        return Promise.reject(new Error('Session expired. Please log in again.'));
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(new Error(errorMessage));
  }
);

export default axiosInstance;
