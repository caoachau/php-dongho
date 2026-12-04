export function getApiErrorMessage(error) {
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "API phản hồi quá chậm. Vui lòng thử lại.";
  }

  const status = error.response?.status;

  if (!status) return "Không thể kết nối với API. Vui lòng thử lại.";
  if (status === 404) return "Không tìm thấy đường dẫn API (HTTP 404).";
  if (status >= 500) return `Máy chủ API gặp lỗi (HTTP ${status}).`;

  return `Yêu cầu API thất bại (HTTP ${status}).`;
}
