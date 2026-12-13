import { LoaderCircle } from "lucide-react";

export function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div
      className="flex flex-col items-center justify-center py-16 text-slate-400"
      role="status"
      aria-live="polite"
    >
      <LoaderCircle className="h-8 w-8 animate-spin text-violet-300" />
      <p className="mt-3 text-sm font-medium">{label}</p>
    </div>
  );
}

