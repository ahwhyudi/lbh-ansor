import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  Trash2,
  X,
} from 'lucide-react';
import { Button, cx } from '../components/ui';

/* ---------------- TYPES ---------------- */

export type ToastTone = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  tone: ToastTone;
  title?: string;
  message: string;
  durationMs: number;
}

export interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'warning' | 'primary';
}

interface ActiveConfirmState extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

interface InteractionContextValue {
  isLoading: boolean;
  showLoading: (message?: string) => void;
  hideLoading: () => void;
  withLoading: <T>(message: string, task: () => Promise<T>, options?: { delayMs?: number }) => Promise<T>;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  toast: {
    success: (message: string, title?: string) => void;
    error: (message: string, title?: string) => void;
    info: (message: string, title?: string) => void;
    warning: (message: string, title?: string) => void;
    dismiss: (id: string) => void;
  };
}

const InteractionContext = createContext<InteractionContextValue | null>(null);

/* ---------------- GLOBAL LOADING OVERLAY ---------------- */

function GlobalLoading({ visible, message }: { visible: boolean; message: string }) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="assertive"
      aria-busy="true"
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#1F2421]/35 backdrop-blur-[2px]"
    >
      <div className="bg-white border border-[#E3E8E3] rounded-2xl shadow-[var(--shadow-md)] px-6 py-5 max-w-xs w-full flex flex-col items-center text-center gap-3">
        <span className="w-11 h-11 rounded-xl bg-[#EAF1E8] text-[#154A14] flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-[14px] font-semibold text-[#1F2421]">
            {message || 'Memproses permintaan...'}
          </p>
          <p className="text-[12.5px] text-[#66706A]">
            Mohon tunggu sebentar, jangan tutup halaman.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- CONFIRM DIALOG ---------------- */

function ConfirmDialog({
  state,
  onResolve,
}: {
  state: ActiveConfirmState | null;
  onResolve: (confirmed: boolean) => void;
}) {
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!state) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      cancelBtnRef.current?.focus();
    }, 10);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onResolve(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [state, onResolve]);

  if (!state) return null;

  const tone = state.tone || 'danger';
  const iconWrap =
    tone === 'danger'
      ? 'bg-[#FEF1F1] text-[#991B1B] border-[#F5C2C2]'
      : tone === 'warning'
        ? 'bg-[#FEF6E6] text-[#8A4F08] border-[#F5D99D]'
        : 'bg-[#EAF1E8] text-[#154A14] border-[#C6D8C2]';

  const confirmBtnClass =
    tone === 'danger'
      ? 'bg-[#991B1B] hover:bg-[#7F1D1D] text-white border-transparent focus-visible:ring-[#991B1B]'
      : tone === 'warning'
        ? 'bg-[#B45309] hover:bg-[#92400E] text-white border-transparent focus-visible:ring-[#B45309]'
        : '';

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#1F2421]/45 backdrop-blur-[1.5px]"
        onClick={() => onResolve(false)}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md bg-white border border-[#E3E8E3] rounded-2xl shadow-[var(--shadow-md)] p-5 sm:p-6 space-y-5">
        <div className="flex items-start gap-3.5">
          <span
            className={cx(
              'w-10 h-10 rounded-xl border flex items-center justify-center shrink-0',
              iconWrap
            )}
          >
            {tone === 'danger' ? (
              <Trash2 className="w-5 h-5" aria-hidden="true" />
            ) : tone === 'warning' ? (
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Info className="w-5 h-5" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <h2
              id="confirm-dialog-title"
              className="font-heading font-semibold text-[16.5px] text-[#1F2421] leading-snug"
            >
              {state.title}
            </h2>
            <p
              id="confirm-dialog-desc"
              className="text-[13.5px] text-[#525B56] leading-relaxed"
            >
              {state.description}
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-[#E3E8E3]">
          <Button
            ref={cancelBtnRef}
            variant="secondary"
            onClick={() => onResolve(false)}
            className="w-full sm:w-auto"
          >
            {state.cancelLabel || 'Batal'}
          </Button>
          <Button
            variant="primary"
            onClick={() => onResolve(true)}
            className={cx('w-full sm:w-auto', confirmBtnClass)}
          >
            {state.confirmLabel || (tone === 'danger' ? 'Ya, Hapus' : 'Lanjutkan')}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- TOAST NOTIFICATION STACK ---------------- */

function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  const toneConfig: Record<ToastTone, { box: string; iconColor: string; Icon: typeof CheckCircle2 }> = {
    success: {
      box: 'bg-white border-[#BBDFC7] text-[#1F2421]',
      iconColor: 'text-[#14532D] bg-[#EAF5EE]',
      Icon: CheckCircle2,
    },
    error: {
      box: 'bg-white border-[#F5C2C2] text-[#1F2421]',
      iconColor: 'text-[#991B1B] bg-[#FEF1F1]',
      Icon: AlertCircle,
    },
    warning: {
      box: 'bg-white border-[#F5D99D] text-[#1F2421]',
      iconColor: 'text-[#8A4F08] bg-[#FEF6E6]',
      Icon: AlertTriangle,
    },
    info: {
      box: 'bg-white border-[#C5D8F0] text-[#1F2421]',
      iconColor: 'text-[#1D4E89] bg-[#EEF4FB]',
      Icon: Info,
    },
  };

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed z-[95] top-4 left-4 right-4 sm:left-auto sm:right-5 sm:top-5 sm:w-full sm:max-w-sm flex flex-col gap-2.5 pointer-events-none"
    >
      {toasts.map((item) => {
        const cfg = toneConfig[item.tone];
        const Icon = cfg.Icon;
        return (
          <div
            key={item.id}
            role={item.tone === 'error' ? 'alert' : 'status'}
            className={cx(
              'pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-[var(--shadow-md)] transition-all duration-200 animate-toast-in',
              cfg.box
            )}
          >
            <span
              className={cx(
                'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                cfg.iconColor
              )}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              {item.title && (
                <p className="text-[13px] font-semibold text-[#1F2421] leading-snug">
                  {item.title}
                </p>
              )}
              <p className="text-[13px] text-[#525B56] leading-relaxed break-words">
                {item.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(item.id)}
              aria-label="Tutup notifikasi"
              className="p-1 rounded-md text-[#66706A] hover:text-[#1F2421] hover:bg-[#F2F5F1] transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- PROVIDER ---------------- */

export function InteractionProvider({ children }: { children: ReactNode }) {
  const [loadingCount, setLoadingCount] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState('Memproses permintaan...');
  const [confirmState, setConfirmState] = useState<ActiveConfirmState | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const existingTimer = timersRef.current.get(id);
    if (existingTimer) {
      window.clearTimeout(existingTimer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (tone: ToastTone, message: string, title?: string, durationMs?: number) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const ms = durationMs ?? (tone === 'error' ? 5500 : 4000);
      setToasts((prev) => [...prev.slice(-3), { id, tone, title, message, durationMs: ms }]);
      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, ms);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, []);

  const showLoading = useCallback((message = 'Memproses permintaan...') => {
    setLoadingMessage(message);
    setLoadingCount((c) => c + 1);
  }, []);

  const hideLoading = useCallback(() => {
    setLoadingCount((c) => Math.max(0, c - 1));
  }, []);

  const withLoading = useCallback(
    async <T,>(
      message: string,
      task: () => Promise<T>,
      options?: { delayMs?: number }
    ): Promise<T> => {
      const delayMs = options?.delayMs ?? 120;
      let shown = false;
      const timer = window.setTimeout(() => {
        shown = true;
        setLoadingMessage(message);
        setLoadingCount((c) => c + 1);
      }, delayMs);

      try {
        return await task();
      } finally {
        window.clearTimeout(timer);
        if (shown) {
          setLoadingCount((c) => Math.max(0, c - 1));
        }
      }
    },
    []
  );

  const confirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setConfirmState({ ...options, resolve });
    });
  }, []);

  const handleConfirmResolve = useCallback((confirmed: boolean) => {
    setConfirmState((current) => {
      if (current) {
        current.resolve(confirmed);
      }
      return null;
    });
  }, []);

  const toastApi = useMemo(
    () => ({
      success: (message: string, title?: string) => pushToast('success', message, title),
      error: (message: string, title?: string) => pushToast('error', message, title),
      info: (message: string, title?: string) => pushToast('info', message, title),
      warning: (message: string, title?: string) => pushToast('warning', message, title),
      dismiss: dismissToast,
    }),
    [pushToast, dismissToast]
  );

  const value = useMemo<InteractionContextValue>(
    () => ({
      isLoading: loadingCount > 0,
      showLoading,
      hideLoading,
      withLoading,
      confirm,
      toast: toastApi,
    }),
    [loadingCount, showLoading, hideLoading, withLoading, confirm, toastApi]
  );

  return (
    <InteractionContext.Provider value={value}>
      {children}
      <GlobalLoading visible={loadingCount > 0} message={loadingMessage} />
      <ConfirmDialog state={confirmState} onResolve={handleConfirmResolve} />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </InteractionContext.Provider>
  );
}

export function useInteraction() {
  const ctx = useContext(InteractionContext);
  if (!ctx) {
    throw new Error('useInteraction must be used within InteractionProvider');
  }
  return ctx;
}
