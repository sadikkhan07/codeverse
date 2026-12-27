import React from 'react';
import { CheckCircle2, AlertCircle, Sparkles, X } from 'lucide-react';
import { useCodeVerse } from '../context/CodeVerseContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useCodeVerse();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const borderClass =
          toast.tone === 'success'
            ? 'border-success/50'
            : toast.tone === 'error'
              ? 'border-error/50'
              : 'border-accent-gold/60';
        const iconColor =
          toast.tone === 'success'
            ? 'text-success'
            : toast.tone === 'error'
              ? 'text-error'
              : 'text-accent-amber';

        return (
          <div
            key={toast.id}
            className={`animate-toast-in pointer-events-auto hud-glass border ${borderClass} rounded-xl px-4 py-3 flex items-start gap-3`}
          >
            <span className={`mt-0.5 shrink-0 ${iconColor}`}>
              {toast.tone === 'success' ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : toast.tone === 'error' ? (
                <AlertCircle className="w-4 h-4" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-title text-sm font-semibold text-text-primary leading-snug">
                {toast.title}
              </p>
              {toast.description && (
                <p className="font-body text-xs text-text-secondary mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-text-muted hover:text-text-primary p-0.5 shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
