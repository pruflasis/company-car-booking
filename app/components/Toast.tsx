'use client';
import React, { useEffect } from 'react';

export interface ToastMessage {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export function Toast({ toast, onClose }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isSuccess = toast.type === 'success';
  const isError = toast.type === 'error';
  const isWarning = toast.type === 'warning';

  return (
    <div className="fixed top-5 right-5 z-50 max-w-sm w-full animate-in slide-in-from-top-2 fade-in duration-200">
      <div
        className={`rounded-2xl p-4 shadow-xl border flex items-start space-x-3 text-xs backdrop-blur-md ${
          isSuccess
            ? 'bg-emerald-50/95 border-emerald-300 text-emerald-950'
            : isError
            ? 'bg-rose-50/95 border-rose-300 text-rose-950'
            : isWarning
            ? 'bg-amber-50/95 border-amber-300 text-amber-950'
            : 'bg-slate-50/95 border-slate-300 text-slate-900'
        }`}
      >
        <span className="text-lg leading-none shrink-0">
          {isSuccess ? '✅' : isError ? '❌' : isWarning ? '⚠️' : 'ℹ️'}
        </span>
        <div className="flex-1 font-semibold leading-relaxed">
          {toast.message}
        </div>
        <button
          onClick={onClose}
          type="button"
          aria-label="Close"
          className="text-slate-400 hover:text-slate-700 font-bold text-sm shrink-0 p-0.5 rounded transition"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
