import axios from 'axios';

const BASE_URL = 'http://localhost:8020/api';
const REQUEST_TIMEOUT = 10000; // 10 seconds

// Create Axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: REQUEST_TIMEOUT,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Separate Axios instance for refreshing tokens.
// This prevents the refresh request from triggering its own interceptor.
const refreshClient = axios.create({
  baseURL: BASE_URL,
  timeout: REQUEST_TIMEOUT,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let isRedirectingToLogin = false;
let failedQueue: any[] = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(token);
    }
  });

  failedQueue = [];
};

// Request Interceptor: Attach Auth Token
axiosInstance.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    console.log(error);

    return Promise.reject(error);
  }
);

// Response Interceptor: Handle errors (e.g., token expiry)
axiosInstance.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const status = error.response?.status;

    // Only attempt refresh for unauthorized requests.
    // Never retry the refresh request itself or login requests.
    const isAuthEndpoint =
      originalRequest.url?.includes('/auth/login') ||
      originalRequest.url?.includes('/auth/refresh');

    if (status !== 401 || originalRequest._retry || isAuthEndpoint) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    // If another request is already refreshing the token,
    // wait for that request to finish.
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return axiosInstance(originalRequest);
      });
    }

    isRefreshing = true;

    try {
      // Request a new access token using the refresh-token cookie.
      const response = await refreshClient.post('/auth/refresh');

      const newAccessToken = response.data.accessToken;

      if (!newAccessToken) {
        throw new Error('Refresh response did not contain an access token.');
      }

      // Save the new access token.
      localStorage.setItem('auth_token', newAccessToken);

      // Resolve all queued requests.
      processQueue(null, newAccessToken);

      // Retry the original request.
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return axiosInstance(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);

      // localStorage.removeItem('auth_token');
      // localStorage.removeItem('user_info');

      // if (typeof window !== 'undefined' && !window.location.pathname.endsWith('/login')) {
      //   window.location.href = '/login';
      // }

      const refreshStatus = refreshError.response?.status;

      if (refreshStatus === 401 || refreshStatus === 403) {
        alert('Session expired. Kindly relogin to your account');
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_info');
        localStorage.removeItem('ams_auth');

        if (
          typeof window !== 'undefined' &&
          !isRedirectingToLogin &&
          window.location.pathname !== '/login'
        ) {
          isRedirectingToLogin = true;

          window.location.replace('/login');
        }
      }

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default axiosInstance;
