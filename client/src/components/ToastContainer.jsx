import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export function ToastContainer({ toasts, onDismiss }) {
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed right-4 bottom-4 z-50 flex max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'error'
            ? AlertCircle
            : toast.type === 'success'
              ? CheckCircle2
              : Info;
        const accent =
          toast.type === 'error'
            ? 'border-red-500/40 bg-zinc-950/95 text-red-200'
            : toast.type === 'success'
              ? 'border-emerald-500/40 bg-zinc-950/95 text-emerald-100'
              : 'border-zinc-700 bg-zinc-950/95 text-zinc-100';

        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-md ${accent}`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-zinc-400 transition hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
