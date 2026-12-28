import {
  useEffect,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  X,
} from 'lucide-react';

export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/* ---------------- BUTTON ---------------- */

export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  extra?: string
): string {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#154A14] focus-visible:ring-offset-2';

  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-[#154A14] hover:bg-[#10380F] text-white border border-transparent shadow-[var(--shadow-xs)]',
    secondary: 'bg-white hover:bg-[#F7F9F6] text-[#1F2421] border border-[#E3E8E3] hover:border-[#CBD3CB]',
    soft: 'bg-[#EAF1E8] hover:bg-[#154A14] text-[#154A14] hover:text-white border border-transparent',
    ghost: 'bg-transparent hover:bg-[#F2F5F1] text-[#1F2421] border border-transparent',
    danger: 'bg-white hover:bg-[#FEF1F1] text-[#991B1B] border border-[#E3E8E3] hover:border-[#F5C2C2]',
  };

  const sizes: Record<ButtonSize, string> = {
    sm: 'min-h-[36px] px-3 py-1.5 text-[13px]',
    md: 'min-h-[42px] sm:min-h-[40px] px-4 py-2 text-[14px]',
    lg: 'min-h-[46px] px-5 py-3 text-[14px] font-semibold',
  };

  return cx(base, variants[variant], sizes[size], extra);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  ref,
  ...props
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonClasses(variant, size, className)}
      {...props}
    />
  );
}

/* ---------------- FORM CONTROLS ---------------- */

const controlBase =
  'w-full bg-white text-[#1F2421] placeholder:text-[#66706A]/80 border border-[#CBD3CB] rounded-lg transition-colors duration-150 focus:outline-none focus:border-[#154A14] focus:ring-2 focus:ring-[#154A14]/15 aria-[invalid=true]:border-[#DC2626] aria-[invalid=true]:focus:border-[#DC2626] aria-[invalid=true]:focus:ring-[#DC2626]/15 disabled:bg-[#F2F5F1] disabled:text-[#66706A]';

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cx(controlBase, 'min-h-[44px] sm:min-h-[40px] px-3.5 py-2 text-[14px]', className)}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cx(controlBase, 'min-h-[44px] sm:min-h-[40px] px-3.5 py-2 text-[14px] pr-8', className)}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cx(controlBase, 'px-3.5 py-2.5 text-[14px] leading-relaxed', className)}
      {...props}
    />
  );
}

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  helper?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}

export function Field({
  id,
  label,
  required,
  helper,
  error,
  children,
  className,
}: FieldProps) {
  return (
    <div className={cx('space-y-1.5', className)}>
      <label
        htmlFor={id}
        className="block text-[13px] font-medium text-[#1F2421]"
      >
        {label}
        {required && <span className="text-[#991B1B] ml-0.5" aria-hidden="true">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-[12.5px] text-[#991B1B]" role="alert">
          {error}
        </p>
      ) : helper ? (
        <p className="text-[12.5px] text-[#66706A]">{helper}</p>
      ) : null}
    </div>
  );
}

/* ---------------- CARD ---------------- */

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({ children, className, padding = 'md' }: CardProps) {
  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8',
  };
  return (
    <div className={cx('surface-card', paddings[padding], className)}>
      {children}
    </div>
  );
}

/* ---------------- PAGE HEADER (Enterprise Dashboard) ---------------- */

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
      <div className="min-w-0">
        <h1 className="type-page text-[#1F2421]">{title}</h1>
        {description && (
          <p className="mt-1.5 text-[14px] text-[#525B56] max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
    </div>
  );
}

/* ---------------- STATUS BADGE ---------------- */

export type BadgeTone = 'brand' | 'success' | 'warning' | 'info' | 'danger' | 'neutral';

interface StatusBadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function StatusBadge({
  children,
  tone = 'neutral',
  className,
}: StatusBadgeProps) {
  const tones: Record<BadgeTone, string> = {
    brand: 'bg-[#EAF1E8] text-[#154A14] border-[#C6D8C2]',
    success: 'bg-[#EAF5EE] text-[#14532D] border-[#BBDFC7]',
    warning: 'bg-[#FEF6E6] text-[#8A4F08] border-[#F5D99D]',
    info: 'bg-[#EEF4FB] text-[#1D4E89] border-[#C5D8F0]',
    danger: 'bg-[#FEF1F1] text-[#991B1B] border-[#F5C2C2]',
    neutral: 'bg-[#F2F5F1] text-[#525B56] border-[#E3E8E3]',
  };

  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 px-2.5 py-0.5 text-[12px] font-medium rounded-md border whitespace-nowrap',
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/* ---------------- ALERT ---------------- */

export type AlertTone = 'info' | 'success' | 'warning' | 'error';

interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Alert({
  tone = 'info',
  title,
  children,
  className,
}: AlertProps) {
  const styles: Record<AlertTone, { box: string; icon: typeof Info }> = {
    info: {
      box: 'bg-[#EEF4FB] text-[#1D4E89] border-[#C5D8F0]',
      icon: Info,
    },
    success: {
      box: 'bg-[#EAF5EE] text-[#14532D] border-[#BBDFC7]',
      icon: CheckCircle2,
    },
    warning: {
      box: 'bg-[#FEF6E6] text-[#8A4F08] border-[#F5D99D]',
      icon: AlertCircle,
    },
    error: {
      box: 'bg-[#FEF1F1] text-[#991B1B] border-[#F5C2C2]',
      icon: AlertCircle,
    },
  };
  const Icon = styles[tone].icon;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cx(
        'flex items-start gap-2.5 p-3.5 rounded-lg border text-[13.5px] leading-relaxed',
        styles[tone].box,
        className
      )}
    >
      <Icon className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="min-w-0">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}

/* ---------------- EMPTY STATE ---------------- */

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cx(
        'px-6 py-12 text-center bg-[#F7F9F6] border border-[#E3E8E3] rounded-xl',
        className
      )}
    >
      {icon && (
        <div className="mx-auto mb-3 w-10 h-10 rounded-lg bg-[#EAF1E8] text-[#154A14] flex items-center justify-center">
          {icon}
        </div>
      )}
      <p className="type-card text-[#1F2421]">{title}</p>
      {description && (
        <p className="mt-1.5 text-[14px] text-[#525B56] max-w-md mx-auto">
          {description}
        </p>
      )}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

/* ---------------- MODAL ---------------- */

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'md' | 'lg' | 'xl';
  footer?: ReactNode;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  size = 'lg',
  footer,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-3xl',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
    >
      <div
        className="fixed inset-0 bg-[#1F2421]/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cx(
          'relative z-10 w-full bg-white border border-[#E3E8E3] rounded-xl shadow-[var(--shadow-md)] max-h-[92vh] flex flex-col overflow-hidden',
          widths[size]
        )}
      >
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[#E3E8E3] shrink-0">
          <div className="min-w-0">
            {subtitle && (
              <p className="font-mono-tabular text-[12px] font-medium text-[#154A14] mb-0.5">
                {subtitle}
              </p>
            )}
            <h2 className="type-card text-[#1F2421]">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="p-2 -mr-1 rounded-lg text-[#525B56] hover:bg-[#F2F5F1] hover:text-[#1F2421] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">{children}</div>

        {footer && (
          <div className="px-5 sm:px-6 py-3.5 border-t border-[#E3E8E3] bg-[#F7F9F6] flex flex-wrap items-center justify-end gap-2.5 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- PAGINATION ---------------- */

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  shownCount?: number;
  itemLabel?: string;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  shownCount,
  itemLabel = 'item',
  onPageChange,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div
      className={cx(
        'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[13px] text-[#525B56]',
        className
      )}
    >
      <p className="tabular-nums text-center sm:text-left">
        {typeof totalItems === 'number' && typeof shownCount === 'number'
          ? `Menampilkan ${shownCount} dari ${totalItems} ${itemLabel}`
          : `Halaman ${currentPage} dari ${totalPages}`}
      </p>
      <div className="flex items-center justify-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Sebelumnya</span>
        </Button>
        <span className="px-2 font-mono-tabular text-[12.5px] text-[#525B56]">
          {currentPage}/{totalPages}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        >
          <span>Berikutnya</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

/* ---------------- FILTER TABS ---------------- */

interface FilterTabsProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
  className?: string;
}

export function FilterTabs({
  options,
  value,
  onChange,
  ariaLabel = 'Filter kategori',
  className,
}: FilterTabsProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cx('flex flex-wrap items-center gap-2', className)}
    >
      {options.map((opt) => {
        const active = opt === value;
        return (
          <button
            key={opt}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt)}
            className={cx(
              'min-h-[38px] px-3.5 py-1.5 text-[13px] font-medium rounded-lg border transition-colors duration-150 cursor-pointer whitespace-nowrap',
              active
                ? 'bg-[#154A14] text-white border-[#154A14]'
                : 'bg-white text-[#1F2421] border-[#E3E8E3] hover:bg-[#F7F9F6] hover:border-[#CBD3CB]'
            )}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
