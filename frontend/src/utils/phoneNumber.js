export function normalizeVietnamesePhone(value) {
  return value.replace(/[\s().-]/g, "").replace(/^\+84/, "0");
}

export function isVietnamesePhone(value) {
  return /^0[1-9]\d{8,9}$/.test(value);
}
