export function getApiErrorMessage(error) {
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "Máy chủ phản hồi quá chậm. Vui lòng thử lại.";
  }

  const status = error.response?.status;

  if (!status) {
    return globalThis.navigator?.onLine === false
      ? "Thiết bị đang mất kết nối mạng. Kiểm tra kết nối rồi thử lại."
      : "Không thể kết nối máy chủ. Kiểm tra kết nối mạng rồi thử lại.";
  }
  if (status === 404) return "Không tìm thấy dữ liệu trên máy chủ (HTTP 404).";
  if (status >= 500)
    return `Máy chủ gặp lỗi (HTTP ${status}). Vui lòng thử lại.`;

  return `Máy chủ không xử lý được yêu cầu (HTTP ${status}).`;
}
