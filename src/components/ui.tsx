import { clsx, type ClassValue } from 'clsx';
import { X } from 'lucide-react';
import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { initials } from '../lib/format';

export const cn = (...inputs: ClassValue[]) => clsx(inputs);

/* ---------------------------------- Button --------------------------------- */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold';
  size?: 'sm' | 'md';
};

export function Button({ variant = 'primary', size = 'md', className, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all disabled:cursor-not-allowed disabled:opacity-45',
        size === 'sm' ? 'px-3.5 py-1.5 text-[13px]' : 'px-5 py-2.5 text-sm',
        variant === 'primary' && 'bg-myg-800 text-sand-50 hover:bg-myg-700 shadow-soft',
        variant === 'secondary' &&
          'border border-myg-900/15 bg-white text-myg-900 hover:border-myg-900/30 hover:bg-sand-50',
        variant === 'ghost' && 'text-myg-800 hover:bg-myg-900/5',
        variant === 'danger' && 'bg-red-600/90 text-white hover:bg-red-600',
        variant === 'gold' && 'bg-gold-500 text-myg-950 hover:bg-gold-400',
        className,
      )}
    />
  );
}

/* ---------------------------------- Badge ---------------------------------- */

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  tone?: 'neutral' | 'green' | 'gold' | 'red' | 'blue' | 'amber';
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: 'bg-myg-900/[0.06] text-myg-800 border-myg-900/10',
    green: 'bg-myg-100 text-myg-800 border-myg-200',
    gold: 'bg-gold-100 text-gold-600 border-gold-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    blue: 'bg-sky-50 text-sky-700 border-sky-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ----------------------------------- Card ---------------------------------- */

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('card p-5 sm:p-6', className)}>{children}</div>;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      {eyebrow && <div className="eyebrow mb-3">{eyebrow}</div>}
      <h2 className="display text-3xl leading-[1.1] text-myg-900 sm:text-4xl">{title}</h2>
      {description && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-myg-900/65">{description}</p>}
    </div>
  );
}

/* ---------------------------------- Inputs --------------------------------- */

export function Field({
  label,
  hint,
  children,
  className,
  required,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
  required?: boolean;
}) {
  return (
    <label className={cn('block', className)}>
      <span className="label">
        {label} {required && <span className="text-gold-600">*</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-myg-900/45">{hint}</span>}
    </label>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn('field', props.className)} />;
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn('field min-h-24 resize-y', props.className)} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn('field cursor-pointer', props.className)} />;
}

/* ---------------------------------- Modal ---------------------------------- */

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-myg-950/55 backdrop-blur-[2px] animate-fade" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-sand-50 shadow-lift animate-rise sm:rounded-2xl',
          wide ? 'sm:max-w-3xl' : 'sm:max-w-xl',
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-myg-900/10 bg-white px-6 py-5">
          <div>
            <h3 className="display text-xl text-myg-900">{title}</h3>
            {description && <p className="mt-1 text-[13px] text-myg-900/60">{description}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-myg-900/50 transition hover:bg-myg-900/5 hover:text-myg-900"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer && (
          <div className="flex flex-wrap justify-end gap-2 border-t border-myg-900/10 bg-white px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------- Misc ----------------------------------- */

export function Avatar({
  name,
  size = 36,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-myg-800 font-semibold tracking-wide text-sand-50',
        className,
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}

export function StatusDot({ tone = 'green' }: { tone?: 'green' | 'gold' | 'red' | 'neutral' }) {
  const colors = { green: 'bg-myg-500', gold: 'bg-gold-500', red: 'bg-red-500', neutral: 'bg-myg-900/30' };
  return <span className={cn('inline-block h-1.5 w-1.5 rounded-full', colors[tone])} />;
}

export function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-myg-900/10', className)}>
      <div
        className="h-full rounded-full bg-myg-500 transition-all duration-500"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-myg-900/15 bg-white/60 px-6 py-14 text-center">
      {icon && <div className="mb-3 text-myg-900/30">{icon}</div>}
      <p className="font-display text-lg text-myg-900">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-myg-900/55">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { key: T; label: string; count?: number }[];
  value: T;
  onChange: (key: T) => void;
}) {
  return (
    <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-full border border-myg-900/10 bg-white p-1">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={cn(
            'whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition',
            value === tab.key
              ? 'bg-myg-800 text-sand-50'
              : 'text-myg-900/60 hover:bg-myg-900/5 hover:text-myg-900',
          )}
        >
          {tab.label}
          {typeof tab.count === 'number' && (
            <span
              className={cn(
                'ml-1.5 rounded-full px-1.5 py-0.5 text-[10px]',
                value === tab.key ? 'bg-white/15' : 'bg-myg-900/[0.07]',
              )}
            >
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function Table({
  head,
  children,
}: {
  head: (string | ReactNode)[];
  children: ReactNode;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-myg-900/10">
            {head.map((h, i) => (
              <th
                key={i}
                className="whitespace-nowrap px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-myg-900/45"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-myg-900/[0.06]">{children}</tbody>
      </table>
    </div>
  );
}
