// Sales of the last 14 days, one bar for each day. Point at a bar, or tab to it, to read its numbers.
import { useState } from 'react';
import type { OwnerSummary } from '../types';
import { taka } from '../lib/format';
import { useCountUp } from '../lib/motion';

const dayName = (date: string, options: Intl.DateTimeFormatOptions) => new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', options);

// The first round number at or above the best day: 1, 2, 2.5 or 5 followed by zeros.
function roundTop(amount: number) {
  const unit = 10 ** Math.floor(Math.log10(Math.max(amount, 1)));
  return [1, 2, 2.5, 5, 10].map((n) => n * unit).find((n) => n >= amount)!;
}

const short = (amount: number) => (amount >= 100_000 ? `৳${amount / 100_000} lakh` : amount >= 1000 ? `৳${amount / 1000}k` : `৳${amount}`);

export default function SalesChart({ days, refusedPercent }: { days: OwnerSummary['days']; refusedPercent: number }) {
  const [pointed, setPointed] = useState<number | null>(null);
  const total = days.reduce((sum, d) => sum + d.sales, 0);
  const orders = days.reduce((sum, d) => sum + d.orders, 0);
  const shownTotal = useCountUp(total);
  const top = roundTop(Math.max(...days.map((d) => d.sales)));
  const day = pointed === null ? null : days[pointed];

  return (
    <section className="flex flex-col rounded-xl border border-line bg-surface p-5 sm:p-6" aria-labelledby="sales-title">
      <h2 id="sales-title" className="text-lg font-bold">
        Sales in the last 14 days
      </h2>
      <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-3">
        <Figure name="Total" value={taka(shownTotal)} big />
        <Figure name="Orders" value={String(orders)} />
        <Figure name="Refused at the door" value={`${refusedPercent}%`} />
      </dl>

      <div className="relative mt-8 min-h-60 flex-1 pl-14">
        {[1, 0.5, 0].map((part) => (
          <div key={part} className="absolute right-0 left-14 border-t border-line" style={{ bottom: `calc(1.75rem + (100% - 1.75rem) * ${part})` }} aria-hidden>
            <span className="absolute right-full mr-2.5 -translate-y-1/2 text-xs whitespace-nowrap text-muted tabular-nums">{short(top * part)}</span>
          </div>
        ))}
        <ul className="absolute inset-0 left-14 flex" onMouseLeave={() => setPointed(null)}>
          {days.map((d, i) => (
            <li
              key={d.date}
              tabIndex={0}
              onMouseEnter={() => setPointed(i)}
              onFocus={() => setPointed(i)}
              onBlur={() => setPointed(null)}
              aria-label={`${dayName(d.date, { day: 'numeric', month: 'long' })}: ${taka(d.sales)}, ${d.orders} ${d.orders === 1 ? 'order' : 'orders'}`}
              className="flex h-full flex-1 flex-col"
            >
              <span className="flex flex-1 items-end justify-center" aria-hidden>
                <span className={`w-3/5 max-w-7 rounded-t bg-signal ${pointed !== null && pointed !== i ? 'opacity-45' : ''}`} style={{ height: `${(d.sales / top) * 100}%` }} />
              </span>
              <span className={`flex h-7 items-end justify-center text-xs ${i === days.length - 1 ? 'font-bold' : 'text-muted'}`} aria-hidden>
                {i === days.length - 1 ? 'Today' : dayName(d.date, { day: 'numeric' })}
              </span>
            </li>
          ))}
        </ul>
        {day && pointed !== null && (
          <div
            className="pointer-events-none absolute -top-3 z-10 -translate-y-full rounded-lg bg-ink px-3 py-2 text-xs whitespace-nowrap text-surface"
            style={pointed < days.length / 2 ? { left: `calc(3.5rem + (100% - 3.5rem) * ${pointed / days.length})` } : { right: `calc((100% - 3.5rem) * ${1 - (pointed + 1) / days.length})` }}
            aria-hidden
          >
            <span className="block text-sm font-bold">{taka(day.sales)}</span>
            {dayName(day.date, { weekday: 'long', day: 'numeric', month: 'long' })}, {day.orders} {day.orders === 1 ? 'order' : 'orders'}
          </div>
        )}
      </div>
    </section>
  );
}

function Figure({ name, value, big = false }: { name: string; value: string; big?: boolean }) {
  return (
    <div>
      <dt className="text-sm text-muted">{name}</dt>
      <dd className={`mt-0.5 font-display font-bold tabular-nums ${big ? 'text-3xl' : 'text-xl leading-9'}`}>{value}</dd>
    </div>
  );
}
