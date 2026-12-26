// Small shared building blocks used across the shop.
import { ReactNode, useEffect, useRef, useState } from 'react';
import { Minus, Package, Plus, X } from 'lucide-react';
import type { Product } from '../types';
import { taka } from '../lib/format';

export const button = {
  primary:
    'inline-flex items-center justify-center gap-2 rounded-[10px] bg-signal px-4 py-2.5 text-sm font-semibold text-on-signal hover:bg-signal-strong disabled:cursor-not-allowed disabled:opacity-50',
  secondary:
    'inline-flex items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:border-signal hover:text-signal disabled:opacity-50',
  quiet: 'inline-flex items-center justify-center gap-2 rounded-[10px] px-3 py-2 text-sm font-medium text-ink hover:bg-sunken',
  icon: 'relative inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-ink hover:bg-sunken',
};

export const inputClass =
  'h-11 w-full rounded-[10px] border border-line bg-surface px-3 text-[0.95rem] text-ink placeholder:text-muted focus:border-signal';

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function ErrorText({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-[10px] bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
      {message}
    </p>
  );
}

// A dialog that traps keyboard focus, closes on Escape and gives focus back when it closes.
export function Dialog({
  title,
  onClose,
  children,
  placement = 'center',
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  placement?: 'center' | 'right';
  footer?: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const focusable = () =>
      [...panel.current!.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select, textarea')].filter(
        (el) => el.offsetParent !== null,
      );
    const items = focusable();
    (items.find((el) => el.dataset.autofocus !== undefined) ?? items[1] ?? items[0])?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key !== 'Tab') return;
      const list = focusable();
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      before?.focus();
    };
  }, []);

  const right = placement === 'right';
  return (
    <div className={`fixed inset-0 z-50 flex ${right ? 'justify-end' : 'items-end justify-center sm:items-center sm:p-4'}`}>
      <div className="absolute inset-0 bg-[#0b0d1f]/55" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className={`relative flex max-h-full w-full flex-col bg-surface shadow-2xl ${
          right ? 'slide-in h-full max-w-md' : 'rise-fast max-h-[92vh] rounded-t-2xl sm:max-w-md sm:rounded-2xl'
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="dialog-title" className="text-lg font-semibold">
            {title}
          </h2>
          <button onClick={onClose} className={button.icon} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <div className="border-t border-line p-5">{footer}</div>}
      </div>
    </div>
  );
}

// Product picture with a neutral placeholder if it cannot load.
// "productId" marks a main picture that moves when its product is opened (see lib/motion.ts).
export function ProductImage({ src, alt, className = '', productId }: { src?: string | null; alt: string; className?: string; productId?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-sunken text-muted ${className}`} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
        <Package size={28} aria-hidden />
      </div>
    );
  }
  return <img src={src} alt={alt} data-picture={productId} loading="lazy" onError={() => setFailed(true)} className={`bg-sunken object-cover ${className}`} />;
}

export function discountPercent(p: Product) {
  return p.mrp && p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
}

export function Price({ product, size = 'md' }: { product: Product; size?: 'md' | 'lg' }) {
  const hasMrp = product.mrp && product.mrp > product.price;
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className={`font-display font-semibold tracking-tight ${size === 'lg' ? 'text-3xl' : 'text-lg'}`}>{taka(product.price)}</span>
      {hasMrp && (
        <span className="text-sm text-muted line-through">
          <span className="sr-only">Regular price </span>
          {taka(product.mrp!)}
        </span>
      )}
    </p>
  );
}

export function StockNote({ stock }: { stock: number }) {
  if (stock <= 0) return <span className="text-sm font-medium text-danger">Out of stock</span>;
  if (stock <= 5) return <span className="text-sm font-medium text-warn">Only {stock} left</span>;
  return <span className="text-sm font-medium text-ok">In stock</span>;
}

export function Stepper({ value, max, onChange, label }: { value: number; max: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="inline-flex h-10 items-center rounded-[10px] border border-line" role="group" aria-label={`Quantity for ${label}`}>
      <button className="flex h-full w-9 items-center justify-center rounded-l-[10px] hover:bg-sunken disabled:opacity-40" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <Minus size={15} />
      </button>
      <span className="w-8 text-center text-sm font-semibold" aria-live="polite">
        {value}
      </span>
      <button className="flex h-full w-9 items-center justify-center rounded-r-[10px] hover:bg-sunken disabled:opacity-40" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <Plus size={15} />
      </button>
    </div>
  );
}

export function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start justify-between gap-4 rounded-[10px] py-2 text-left"
    >
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-muted">{description}</span>}
      </span>
      <span className={`mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${checked ? 'bg-signal' : 'bg-line'}`} aria-hidden>
        <span className={`h-5 w-5 rounded-full bg-surface shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </span>
    </button>
  );
}

// A row of radio buttons that looks like a segmented control.
export function Segmented<T extends string>({
  legend,
  value,
  options,
  onChange,
}: {
  legend: string;
  value: T;
  options: { value: T; label: string; icon?: ReactNode }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className="grid gap-1 rounded-xl bg-sunken p-1" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
        {options.map((o) => (
          <label
            key={o.value}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-[9px] px-2 py-2 text-sm font-medium has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-signal ${
              value === o.value ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
            }`}
          >
            <input type="radio" className="sr-only" name={legend} checked={value === o.value} onChange={() => onChange(o.value)} />
            {o.icon}
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-signal-soft text-signal" aria-hidden>
        {icon}
      </div>
      <h2 className="text-lg font-semibold">{title}</h2>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}
