import axios from "axios";
import { getApiErrorMessage } from "../utils/getApiErrorMessage.js";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 10_000,
  headers: { Accept: "application/json" },
});

export function getCsrfCookie({ signal } = {}) {
  const api = new URL(apiClient.defaults.baseURL, window.location.origin);
  const url = new URL("/sanctum/csrf-cookie", api).href;
  return apiClient.get(url, {
    signal,
    withCredentials: true,
    withXSRFToken: true,
  });
}

apiClient.interceptors.response.use(undefined, (error) => {
  if (!axios.isAxiosError(error) || axios.isCancel(error)) throw error;
  throw new Error(getApiErrorMessage(error), { cause: error });
});

export default apiClient;
