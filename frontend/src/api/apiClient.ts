
import axios from "axios";
import { store } from "../store/store";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  "http://localhost:5000/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Attach Redux access token to every request
apiClient.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.accessToken;

    console.log("TOKEN EXISTS:", !!token);
    console.log("REQUEST URL:", config.url);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle API errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error(
      "API Request Error:",
      error.response?.status,
      error.response?.data || error.message
    );

    return Promise.reject(error);
  }
);

export default apiClient;
