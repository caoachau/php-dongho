import { useEffect, useRef, useState } from "react";
import { cancelGuestOrder } from "../../services/orders.js";
import Confirm from "../ui/Confirm.jsx";
import FormField from "../ui/FormField.jsx";

export default function CancelOrderAction({
  orderCode,
  contact,
  onCancelled,
  onOrderChanged,
}) {
  const request = useRef(null);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => () => request.current?.abort(), []);

  async function confirmCancellation() {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    const { signal } = controller;
    setSubmitting(true);
    setError(null);
    try {
      await cancelGuestOrder(orderCode, contact, reason.trim(), { signal });
      if (!signal.aborted) onCancelled();
    } catch (failure) {
      if (signal.aborted) return;
      const response = failure.cause?.response;
      const fieldErrors =
        response?.status === 422 ? response.data?.errors : null;
      if (
        [403, 404, 409].includes(response?.status) ||
        fieldErrors?.status ||
        fieldErrors?.order_code
      ) {
        onOrderChanged();
        return;
      }
      const reasonError = fieldErrors?.reason;
      setError(
        reasonError
          ? { reason: [].concat(reasonError).join(" ") }
          : {
              message:
                response?.status === 429
                  ? "Bạn đã yêu cầu hủy quá nhiều lần. Vui lòng thử lại sau."
                  : "Chưa xác nhận được đơn đã hủy. Hãy tra cứu lại hoặc thử lại.",
            },
      );
    } finally {
      if (!signal.aborted) {
        request.current = null;
        setSubmitting(false);
      }
    }
  }

  return (
    <>
      <button
        type="button"
        className="store-link mt-4 text-red-800"
        onClick={() => {
          setReason("");
          setError(null);
          setOpen(true);
        }}
      >
        Hủy đơn hàng
      </button>
      <Confirm
        open={open}
        title="Xác nhận hủy đơn hàng"
        description={`Bạn có muốn hủy đơn ${orderCode}?`}
        cancelLabel="Giữ đơn hàng"
        confirmLabel="Xác nhận hủy đơn"
        destructive
        pending={submitting}
        onCancel={() => setOpen(false)}
        onConfirm={confirmCancellation}
      >
        <div className="mt-4">
          <FormField
            as="textarea"
            label="Lý do hủy (nếu có)"
            value={reason}
            maxLength={500}
            rows={3}
            className="resize-y py-2"
            disabled={submitting}
            error={error?.reason}
            onChange={(event) => {
              setReason(event.target.value);
              setError(null);
            }}
          />
          {error?.message && (
            <p role="alert" className="mt-2 text-sm text-red-800">
              {error.message}
            </p>
          )}
        </div>
      </Confirm>
    </>
  );
}
