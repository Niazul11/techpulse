// The TechPulse mark: a T and a P that share one line.
export function Mark({ size = 34, className = 'stroke-signal' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" strokeWidth="7.5" className={`shrink-0 ${className}`} aria-hidden>
      <path d="M5 10H31a9.5 9.5 0 0 1 0 19H25" />
      <path d="M17 10V43" />
    </svg>
  );
}

export const MOTTO = 'Selling trust, earning loyalty';

export default function Logo() {
  return (
    <span className="flex items-center gap-2 sm:gap-3">
      <Mark size={38} className="stroke-signal max-sm:w-[30px]" />
      <span>
        <span className="block font-display text-xl leading-none font-bold">TechPulse</span>
        <span className="mt-1 block text-[11px] sm:text-xs leading-none font-medium whitespace-nowrap">{MOTTO}</span>
      </span>
    </span>
  );
}
