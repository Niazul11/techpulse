import { useEffect, useState } from 'react';
import { ArrowRight, Bike, PackageCheck, PackageOpen, PhoneCall } from 'lucide-react';
import type { OwnerSummary } from '../../types';
import SalesChart from '../../components/SalesChart';
import { ErrorText } from '../../components/ui';
import { today } from '../../lib/format';
import { useCountUp } from '../../lib/motion';
import { links } from '../../lib/router';
import { loadSummary } from '../../lib/store';
import { modelName } from '../../lib/versions';

export default function Today() {
  const [summary, setSummary] = useState<OwnerSummary | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadSummary().then(setSummary).catch((err) => setError(err.message));
  }, []);

  const waiting = summary ? summary.toCall + summary.toPack + summary.toSend : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <p className="font-medium text-muted">{today()}</p>
      <h1 id="page-title" tabIndex={-1} className="mt-1 text-3xl font-bold">
        {!summary ? 'Today' : waiting === 0 ? 'Nothing is waiting for you' : `${waiting} ${waiting === 1 ? 'order needs' : 'orders need'} you today`}
      </h1>
      {error && <div className="mt-6"><ErrorText message={error} /></div>}

      {summary && (
        <>
          <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Job icon={<PhoneCall size={20} />} count={summary.toCall} title="to call" text="Confirm by phone before packing" />
            <Job icon={<PackageOpen size={20} />} count={summary.toPack} title="to pack" text="The customer said yes" />
            <Job icon={<PackageCheck size={20} />} count={summary.toSend} title="to send" text="Packed, waiting for the courier" />
            <Job icon={<Bike size={20} />} count={summary.onTheWay} title="on the way" text="Cash comes back with the courier" quiet />
          </ul>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <SalesChart days={summary.days} refusedPercent={summary.refusedPercent} />

            <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-6">
              <section className="rounded-xl border border-line bg-surface p-5" aria-labelledby="low-title">
                <div className="flex items-baseline justify-between">
                  <h2 id="low-title" className="text-lg font-bold">
                    Running out
                  </h2>
                  <a href={links.ownerProducts} data-plain className="text-sm font-semibold text-signal-ink hover:underline">
                    Add stock
                  </a>
                </div>
                {summary.low.length === 0 && <p className="mt-3 text-sm text-muted">Every product has enough stock.</p>}
                <ul className="mt-2 divide-y divide-line text-sm">
                  {summary.low.slice(0, 5).map((p) => (
                    <li key={p.id} className="flex justify-between gap-4 py-2.5">
                      <span className="truncate">{modelName(p)}</span>
                      <span className={`shrink-0 font-semibold ${p.stock === 0 ? 'text-danger' : 'text-warn'}`}>{p.stock === 0 ? 'Sold out' : `${p.stock} left`}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-xl border border-line bg-surface p-5" aria-labelledby="best-title">
                <h2 id="best-title" className="text-lg font-bold">
                  Selling best
                </h2>
                <ul className="mt-2 divide-y divide-line text-sm">
                  {summary.best.map((p) => (
                    <li key={p.id} className="flex justify-between gap-4 py-2.5">
                      <span className="truncate">{modelName(p)}</span>
                      <span className="shrink-0 font-semibold">{p.sold} sold</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Job({ icon, count, title, text, quiet = false }: { icon: React.ReactNode; count: number; title: string; text: string; quiet?: boolean }) {
  const shown = useCountUp(count);
  const waiting = count > 0 && !quiet;
  return (
    <li>
      <a href={links.ownerOrders} data-plain className={`group flex h-full flex-col rounded-xl border p-5 ${waiting ? 'border-ink bg-ink text-surface' : 'border-line bg-surface hover:border-ink'}`}>
        <span className="flex items-center justify-between">
          <span className={waiting ? 'text-signal' : 'text-muted'} aria-hidden>
            {icon}
          </span>
          <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
        <span className="mt-4 font-display text-2xl font-bold">
          <span className="text-4xl tabular-nums">{shown}</span> {title}
        </span>
        <span className={`mt-1 text-sm ${waiting ? 'opacity-80' : 'text-muted'}`}>{text}</span>
      </a>
    </li>
  );
}
