'use client';

/**
 * Focus-trapped modal dialog. Closes on Escape key or backdrop click.
 * Implements ARIA dialog pattern with focus management per WCAG 2.1 AA.
 */
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  initialFocusRef?: React.RefObject<HTMLElement>;
}

const FOCUSABLE_SELECTORS =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * @param isOpen - Whether the modal is visible.
 * @param onClose - Called when the user dismisses the modal.
 * @param title - Accessible title rendered as the dialog label.
 * @param initialFocusRef - Ref to the element that should receive focus on open.
 */
export function Modal({ isOpen, onClose, title, children, initialFocusRef }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const titleId = 'modal-title';

  // Focus trap
  useEffect(() => {
    if (!isOpen) return;

    const overlay = overlayRef.current;
    if (!overlay) return;

    // Focus first focusable element (or initialFocusRef target)
    const target = initialFocusRef?.current;
    const focusable = overlay.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    setTimeout(() => (target ?? first)?.focus(), 10);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const updated = overlay.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS);
        const f = updated[0];
        const l = updated[updated.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === f) {
            e.preventDefault();
            l?.focus();
          }
        } else {
          if (document.activeElement === l) {
            e.preventDefault();
            f?.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, initialFocusRef]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Panel */}
      <div className="relative z-10 w-full max-w-md rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 id={titleId} className="text-lg font-semibold text-gray-900">
            {title}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>,
    document.body
  );
}
