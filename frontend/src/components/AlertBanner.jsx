import { AlertCircle, CheckCircle2, X } from "lucide-react";

export function AlertBanner({ type = "error", message, onDismiss }) {
  if (!message) return null;

  const isSuccess = type === "success";
  const styles = isSuccess
    ? "border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-100"
    : "border-rose-400/20 bg-rose-400/[0.08] text-rose-100";

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${styles}`}
    >
      <div className="flex items-start gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
        ) : (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
        )}
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="rounded p-0.5 text-current opacity-70 transition hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

