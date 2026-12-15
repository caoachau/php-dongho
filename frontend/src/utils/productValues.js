const currency = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 2,
});

export function isSaleDisabled(status) {
  return status === "inactive" || status === "discontinued";
}

export function getNonNegativeNumber(value) {
  if (
    typeof value !== "number" &&
    !(typeof value === "string" && value.trim())
  ) {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

export function formatPrice(value) {
  const amount = getNonNegativeNumber(value);
  return amount === null ? "Liên hệ để biết giá" : currency.format(amount);
}
