import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 10_000,
  headers: { Accept: "application/json" },
});

function getErrorMessage(error) {
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "API phản hồi quá chậm. Vui lòng thử lại.";
  }

  const status = error.response?.status;

  if (!status) return "Không thể kết nối với API. Vui lòng thử lại.";
  if (status === 404) return "Không tìm thấy đường dẫn API (HTTP 404).";
  if (status >= 500) return `Máy chủ API gặp lỗi (HTTP ${status}).`;

  return `Yêu cầu API thất bại (HTTP ${status}).`;
}

apiClient.interceptors.response.use(undefined, (error) => {
  if (!axios.isAxiosError(error) || axios.isCancel(error)) throw error;
  throw new Error(getErrorMessage(error), { cause: error });
});

export default apiClient;
