// src/hooks/useToast.js
import { createContext, createElement, useCallback, useContext, useRef, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef();

  const notify = useCallback((message) => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), message });
    timer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  return createElement(ToastContext.Provider, { value: { toast, notify } }, children);
}

export const useToast = () => useContext(ToastContext);

// Copies the email address and confirms it with a toast.
export function useCopyEmail(email) {
  const { notify } = useToast();
  return useCallback(async () => {
    try {
      await navigator.clipboard.writeText(email);
      notify('Email copied to clipboard');
    } catch {
      // Older browsers / denied permission: fall back to a hidden textarea copy.
      const ta = Object.assign(document.createElement('textarea'), { value: email });
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      notify(ok ? 'Email copied to clipboard' : email);
    }
  }, [email, notify]);
}
