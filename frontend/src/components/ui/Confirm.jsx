import { useEffect, useId, useRef } from "react";
import Button from "./Button.jsx";

export default function Confirm({
  open,
  title,
  description,
  onCancel,
  onConfirm,
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy",
  pending = false,
  destructive = false,
}) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const dialog = dialogRef.current;
    dialog.showModal();
    cancelRef.current?.focus();
    return () => dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onCancel();
      }}
      className="m-auto max-h-[90dvh] w-11/12 max-w-md overflow-y-auto rounded-2xl border border-ink/10 bg-white p-5 text-ink shadow-lg backdrop:bg-ink/50 sm:p-6"
    >
      <h2
        id={titleId}
        className="text-xl font-semibold wrap-anywhere text-bronze"
      >
        {title}
      </h2>
      {description && (
        <p id={descriptionId} className="mt-2 leading-relaxed wrap-anywhere">
          {description}
        </p>
      )}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button
          ref={cancelRef}
          type="button"
          onClick={onCancel}
          disabled={pending}
          className="min-h-11 rounded-lg border border-ink/15 px-4 py-2 font-medium text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze disabled:opacity-60"
        >
          {cancelLabel}
        </button>
        <Button onClick={onConfirm} loading={pending} error={destructive}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
