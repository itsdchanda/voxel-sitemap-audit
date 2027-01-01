import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function ArrowRight({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path d="M4 10h11M11 5.5 15.5 10 11 14.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowUpRight({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path d="M6.5 13.5 13.5 6.5M7.5 6.5h6v6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path d="m3 8.5 3.2 3.2L13 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AlertIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path d="M8 5v4M8 11.4v.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="8" cy="8" r="6.2" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export type PillVariant = 'dark' | 'light' | 'quiet';
export type PillSize = 'md' | 'sm';

const VARIANT_CLASS: Record<PillVariant, string> = {
  dark: 'pill-dark',
  light: 'pill-light',
  quiet: 'pill-quiet',
};

function pillClass(variant: PillVariant, size: PillSize, extra?: string): string {
  return [VARIANT_CLASS[variant], size === 'sm' ? 'pill-sm' : '', extra ?? ''].filter(Boolean).join(' ');
}

export function PillLink({
  to,
  children,
  variant = 'dark',
  size = 'md',
  className,
  arrow = false,
}: {
  to: string;
  children: ReactNode;
  variant?: PillVariant;
  size?: PillSize;
  className?: string;
  arrow?: boolean;
}) {
  return (
    <Link to={to} className={pillClass(variant, size, className)}>
      {children}
      {arrow ? <ArrowRight /> : null}
    </Link>
  );
}

export function PillButton({
  children,
  onClick,
  variant = 'light',
  size = 'md',
  className,
  type = 'button',
  disabled,
  arrow = false,
  ariaLabel,
  pressed,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: PillVariant;
  size?: PillSize;
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  arrow?: boolean;
  ariaLabel?: string;
  pressed?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={pressed}
      className={`${pillClass(variant, size, className)} disabled:cursor-not-allowed disabled:opacity-45`}
    >
      {children}
      {arrow ? <ArrowRight /> : null}
    </button>
  );
}

/** Accessible on/off switch used for strict mode and local history. */
export function Switch({
  checked,
  onChange,
  label,
  description,
  id,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  id: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p id={`${id}-label`} className="text-[0.85rem] font-semibold text-ink">
          {label}
        </p>
        {description ? <p className="hint mt-0.5">{description}</p> : null}
      </div>
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors ${
          checked ? 'border-violet bg-violet' : 'border-line-strong bg-surface-2'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-4.5 w-4.5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}

/** Small caps label used above sections. */
export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`eyebrow text-muted ${className}`}>{children}</p>;
}

/** Hairline rule with generous breathing room. */
export function Rule({ className = '' }: { className?: string }) {
  return <div className={`divider ${className}`} role="presentation" />;
}
