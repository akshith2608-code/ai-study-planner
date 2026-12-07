import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { uid } from '../../lib/utils';

const ToastContext = createContext(null);

const tones = {
  success: {
    icon: CheckCircle2,
    iconClass: 'text-emerald-300',
    ring: 'border-emerald-400/20',
    glow: 'bg-emerald-500/10',
  },
  error: {
    icon: AlertCircle,
    iconClass: 'text-rose-300',
    ring: 'border-rose-400/20',
    glow: 'bg-rose-500/10',
  },
  info: {
    icon: Info,
    iconClass: 'text-violet-300',
    ring: 'border-violet-400/20',
    glow: 'bg-violet-500/10',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const addToast = useCallback(
    (message, options = {}) => {
      const id = uid();
      setToasts((current) => [
        ...current.slice(-2),
        { id, message, tone: options.tone || 'success', title: options.title },
      ]);
      const timer = setTimeout(() => dismiss(id), options.duration || 3200);
      timers.current.set(id, timer);
    },
    [dismiss]
  );

  useEffect(
    () => () => {
      timers.current.forEach((timer) => clearTimeout(timer));
    },
    []
  );

  return (
    <ToastContext.Provider value={addToast}>
      {children}
      <div
        className="pointer-events-none fixed bottom-24 right-4 z-[70] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:bottom-6 sm:right-6"
        aria-live="polite"
      >
        {toasts.map((toast) => {
          const tone = tones[toast.tone] || tones.success;
          const Icon = tone.icon;
          return (
            <div
              key={toast.id}
              className={`animate-toast pointer-events-auto flex items-start gap-3 rounded-2xl border ${tone.ring} bg-[#0d1322]/95 px-4 py-3 shadow-2xl backdrop-blur-xl`}
            >
              <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${tone.glow}`}>
                <Icon size={16} className={tone.iconClass} />
              </span>
              <div className="min-w-0 flex-1">
                {toast.title && (
                  <p className="text-xs font-semibold text-white">{toast.title}</p>
                )}
                <p className="text-[13px] leading-snug text-slate-300">{toast.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="mt-0.5 text-slate-500 transition hover:text-white"
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>.');
  return context;
}
