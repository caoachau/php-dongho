import Button from "./Button.jsx";

export default function ApiErrorState({
  title,
  message,
  onRetry,
  retrying,
  heading: Heading = "h3",
}) {
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-800/20 bg-red-50 p-4 sm:p-5">
      <div className="min-w-0 flex-1 basis-52 wrap-anywhere">
        {retrying ? (
          <p role="status" className="font-semibold text-ink">
            Đang tải lại danh sách…
          </p>
        ) : (
          <div role="alert">
            <Heading className="font-semibold text-red-900">{title}</Heading>
            <p className="mt-1 text-sm leading-relaxed text-red-900">
              {message}
            </p>
          </div>
        )}
      </div>
      <Button
        onClick={onRetry}
        error
        loading={retrying}
        loadingText="Đang thử lại…"
        className="w-full sm:w-auto"
      >
        Thử lại
      </Button>
    </div>
  );
}
