// Where an order is now, as one line of steps with the time each step happened.
import { Check, X } from 'lucide-react';
import type { OrderEvent, OrderStatus } from '../types';
import { dayAndTime } from '../lib/format';
import { PATH, STEP_NAME } from '../lib/steps';

export default function OrderSteps({ status, events }: { status: OrderStatus; events: OrderEvent[] }) {
  const at = (step: OrderStatus) => events.find((e) => e.kind === step)?.at;
  const stopped = status === 'cancelled' || status === 'returned';
  // A stopped order shows the steps it reached, and then where it ended.
  const steps: OrderStatus[] = stopped ? [...PATH.filter((s) => at(s)), status] : [...PATH];
  const now = steps.indexOf(status);

  return (
    <ol className="sm:flex">
      {steps.map((step, i) => {
        const done = i <= now;
        const time = at(step);
        return (
          <li key={step} aria-current={i === now ? 'step' : undefined} className="relative flex gap-3 pb-4 last:pb-0 sm:block sm:flex-1 sm:pr-3 sm:pb-0 sm:last:flex-none">
            {i < steps.length - 1 && <span className={`absolute top-6 bottom-0 left-[11px] w-0.5 sm:top-[11px] sm:right-0 sm:bottom-auto sm:left-6 sm:h-0.5 sm:w-auto ${i < now ? 'bg-signal' : 'bg-line'}`} aria-hidden />}
            <span
              aria-hidden
              className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                stopped && i === now ? 'bg-ink text-surface' : done ? 'bg-signal text-on-signal' : 'border-2 border-line bg-surface'
              }`}
            >
              {done && (stopped && i === now ? <X size={14} strokeWidth={3} /> : <Check size={14} strokeWidth={3} />)}
            </span>
            <span className="max-sm:flex max-sm:flex-1 max-sm:items-baseline max-sm:justify-between">
              <span className={`block text-sm sm:mt-2 leading-tight ${i === now ? 'font-bold' : done ? 'font-medium' : 'text-muted'}`}>{STEP_NAME[step]}</span>
              {time && <span className="mt-0.5 block text-xs text-muted">{dayAndTime(time)}</span>}
            </span>
            {!done && <span className="sr-only">Not yet</span>}
          </li>
        );
      })}
    </ol>
  );
}
