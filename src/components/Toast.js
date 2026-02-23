// src/components/Toast.js
import React, { useState, useCallback } from 'react';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';

let toastFn = null;

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  }, []);

  toastFn = addToast;

  const icons = { success: CheckCircle, error: XCircle, info: Info };

  return (
    <div className="toast-container">
      {toasts.map(toast => {
        const Icon = icons[toast.type] || Info;
        return (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <Icon size={16} />
            <span style={{ flex: 1 }}>{toast.message}</span>
            <button
              onClick={() => setToasts(t => t.filter(x => x.id !== toast.id))}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 0 }}
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export const toast = {
  success: (msg) => toastFn?.(msg, 'success'),
  error: (msg)   => toastFn?.(msg, 'error'),
  info: (msg)    => toastFn?.(msg, 'info'),
};