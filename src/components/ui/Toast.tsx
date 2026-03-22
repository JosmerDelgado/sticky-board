'use client';

/**
 * Non-blocking toast notification. Renders at bottom-left, auto-dismisses after 4 s.
 * Includes an aria-live region so screen readers announce the message.
 */
import { useEffect } from 'react';

type ToastType = 'error' | 'info' | 'success';

interface ToastProps {
  message: string;
  type?: ToastType;
  onDismiss: () => void;
  durationMs?: number;
}

const typeClasses: Record<ToastType, string> = {
  error: 'bg-red-600 text-white',
  info: 'bg-gray-800 text-white',
  success: 'bg-emerald-600 text-white',
};

/**
 * @param message - Text to display.
 * @param type - Visual variant: 'error' | 'info' | 'success'.
 * @param onDismiss - Called after durationMs or when the close button is clicked.
 * @param durationMs - Auto-dismiss delay in milliseconds (default 4000).
 */
export function Toast({ message, type = 'info', onDismiss, durationMs = 4000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(timer);
  }, [onDismiss, durationMs]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={[
        'fixed bottom-6 left-6 z-50 flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg',
        'animate-in slide-in-from-bottom-2 duration-200',
        typeClasses[type],
      ].join(' ')}
    >
      <span className="text-sm font-medium">{message}</span>
      <button
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 rounded p-0.5 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <svg
          aria-hidden="true"
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
