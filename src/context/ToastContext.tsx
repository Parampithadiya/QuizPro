import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  title?: string;
  duration?: number;
}

interface ToastContextType {
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastType, title?: string, duration?: number) => void;
  removeToast: (id: string) => void;
  toast: {
    success: (message: string, title?: string, duration?: number) => void;
    info: (message: string, title?: string, duration?: number) => void;
    warning: (message: string, title?: string, duration?: number) => void;
    error: (message: string, title?: string, duration?: number) => void;
  };
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const showToast = useCallback((
    message: string,
    type: ToastType = 'info',
    title?: string,
    duration = 4500
  ) => {
    const id = 'toast_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const newToast: ToastItem = { id, message, type, title, duration };

    setToasts(prev => [...prev, newToast]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, [removeToast]);

  const toastHelpers = {
    success: (msg: string, title?: string, duration?: number) => showToast(msg, 'success', title, duration),
    info: (msg: string, title?: string, duration?: number) => showToast(msg, 'info', title, duration),
    warning: (msg: string, title?: string, duration?: number) => showToast(msg, 'warning', title, duration),
    error: (msg: string, title?: string, duration?: number) => showToast(msg, 'error', title, duration),
  };

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast, toast: toastHelpers }}>
      {children}

      {/* Bottom Right Corner Toast Container */}
      <div 
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[99999] flex flex-col gap-2.5 max-w-sm sm:max-w-md w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((t) => {
          let icon = <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />;
          let borderAccent = 'border-l-4 border-l-indigo-500';
          let iconBg = 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400';

          if (t.type === 'success') {
            icon = <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />;
            borderAccent = 'border-l-4 border-l-emerald-500';
            iconBg = 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400';
          } else if (t.type === 'warning') {
            icon = <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />;
            borderAccent = 'border-l-4 border-l-amber-500';
            iconBg = 'bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400';
          } else if (t.type === 'error') {
            icon = <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />;
            borderAccent = 'border-l-4 border-l-rose-500';
            iconBg = 'bg-rose-50 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400';
          }

          return (
            <div
              key={t.id}
              role="alert"
              className={`pointer-events-auto w-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xl shadow-slate-900/10 dark:shadow-black/40 p-4 flex items-start gap-3.5 transition-all duration-300 transform translate-y-0 opacity-100 ${borderAccent} animate-in slide-in-from-bottom-4 fade-in`}
            >
              <div className={`p-1.5 rounded-xl shrink-0 ${iconBg}`}>
                {icon}
              </div>

              <div className="flex-1 min-w-0 pr-1">
                {t.title && (
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                    {t.title}
                  </h4>
                )}
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-0.5 break-words">
                  {t.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
