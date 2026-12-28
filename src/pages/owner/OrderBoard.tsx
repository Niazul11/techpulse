// Every order as a card in the column of its step. One button moves it to the next column.
import { useEffect, useState } from 'react';
import { ArrowRight, Phone, PhoneMissed, Printer } from 'lucide-react';
import type { OrderEvent, OrderStatus, OwnerOrder } from '../../types';
import Memo from '../../components/Memo';
import { button, Dialog, ErrorText, ProductImage } from '../../components/ui';
import { ago, dayAndTime, taka } from '../../lib/format';
import { slideOrder } from '../../lib/motion';
import { nextSteps, STEP_ACTION, STEP_NAME } from '../../lib/steps';
import { loadOwnerOrders, markNoAnswer, moveOrder } from '../../lib/store';
import { useToast } from '../../lib/toast';
import { modelName } from '../../lib/versions';

const COLUMNS: { title: string; has: OrderStatus[]; empty: string }[] = [
  { title: 'To call', has: ['pending'], empty: 'Nobody to call' },
  { title: 'To pack', has: ['confirmed'], empty: 'Nothing to pack' },
  { title: 'To send', has: ['processing'], empty: 'Nothing to send' },
  { title: 'On the way', has: ['shipped'], empty: 'Nothing on the road' },
  { title: 'Finished', has: ['delivered', 'cancelled', 'returned'], empty: 'No finished orders' },
];
const SHOWN_FINISHED = 8;

const missedCalls = (o: OwnerOrder) => o.events.filter((e) => e.kind === 'no_answer').length;
const withEvent = (o: OwnerOrder, kind: OrderEvent['kind']) => [...o.events, { kind, person: '', at: new Date().toISOString() }];
const bump = (o: OwnerOrder) => o.events.at(-1)?.at ?? o.createdAt;

export default function OrderBoard({ search, onStockChange }: { search: string; onStockChange: () => Promise<void> }) {
  const [orders, setOrders] = useState<OwnerOrder[] | null>(null);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);
  const [memoFor, setMemoFor] = useState<OwnerOrder | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  useEffect(() => {
    loadOwnerOrders().then(setOrders).catch((err) => setError(err.message));
  }, []);

  // Shows the change at once and saves it. Then the orders are read again, so the board ends up with what is in the
  // database. When saving fails, the order goes back to where it was.
  async function save(order: OwnerOrder, changed: OwnerOrder, work: () => Promise<unknown>, message: string) {
    if (busy) return;
    setBusy(true);
    const show = (o: OwnerOrder) => setOrders((all) => all && all.map((x) => (x.id === o.id ? o : x)));
    slideOrder(order.id, () => show(changed));
    try {
      await work();
      toast(message);
    } catch (err) {
      slideOrder(order.id, () => show(order));
      toast((err as Error).message);
    }
    try {
      setOrders(await loadOwnerOrders());
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  function move(order: OwnerOrder, to: OrderStatus) {
    const ends = to === 'cancelled' || to === 'returned';
    if (ends && !window.confirm(`Order #${order.id}: ${STEP_ACTION[to].toLowerCase()}? Its products go back into stock.`)) return;
    const changed = { ...order, status: to, next: nextSteps(to), events: withEvent(order, to) };
    save(order, changed, () => moveOrder(order.id, to), `Order #${order.id}: ${STEP_NAME[to].toLowerCase()}`).then(() => {
      if (ends) onStockChange().catch(() => {});
    });
  }

  function noAnswer(order: OwnerOrder) {
    save(order, { ...order, events: withEvent(order, 'no_answer') }, () => markNoAnswer(order.id), `Order #${order.id}: call again later`);
  }

  const text = search.trim().toLowerCase();
  const found = (orders ?? []).filter((o) => !text || `#${o.id} ${o.customerName} ${o.phone}`.toLowerCase().includes(text));
  const open = orders?.find((o) => o.id === openId);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold">
        {text ? `Orders matching “${search.trim()}”` : 'Orders'}
      </h1>
      {error && <div className="mt-4"><ErrorText message={error} /></div>}
      {!orders && !error && <p className="mt-6 text-muted">Loading orders</p>}

      {orders && (
        <div className="mt-6 grid gap-2.5 md:grid-cols-3 lg:grid-cols-5">
          {COLUMNS.map((column) => {
            const all = found.filter((o) => column.has.includes(o.status));
            const finished = column.title === 'Finished';
            // Work waits in the order it came in; finished orders show the latest first.
            const cards = finished ? [...all].sort((a, b) => bump(b).localeCompare(bump(a))).slice(0, text ? undefined : SHOWN_FINISHED) : [...all].reverse();
            return (
              <section key={column.title} aria-label={column.title} className="min-w-0 rounded-xl bg-sunken p-2.5">
                <h2 className="flex items-baseline justify-between px-1.5 pt-1 pb-3 text-base font-bold">
                  {column.title} <span className="font-semibold text-muted tabular-nums">{all.length}</span>
                </h2>
                {cards.length === 0 && <p className="px-1.5 pb-3 text-sm text-muted">{column.empty}</p>}
                <ul className="space-y-2.5">
                  {cards.map((o) => (
                    <OrderCard key={o.id} order={o} busy={busy} onOpen={() => setOpenId(o.id)} onMove={(to) => move(o, to)} onNoAnswer={() => noAnswer(o)} />
                  ))}
                </ul>
                {all.length > cards.length && <p className="px-1.5 pt-3 pb-1 text-sm text-muted">and {all.length - cards.length} older</p>}
              </section>
            );
          })}
        </div>
      )}

      {open && !memoFor && (
        <Dialog
          title={`Order #${open.id}`}
          placement="right"
          onClose={() => setOpenId(null)}
          footer={
            <div className="grid grid-cols-2 gap-2">
              {open.next.map((to, i) => (
                <button key={to} disabled={busy} onClick={() => move(open, to)} className={i === 0 ? `${button.primary} col-span-2 h-12` : button.secondary}>
                  {STEP_ACTION[to]}
                </button>
              ))}
              <button onClick={() => setMemoFor(open)} className={`${button.secondary} ${open.next.length === 0 ? 'col-span-2' : ''}`}>
                <Printer size={16} aria-hidden /> Print memo
              </button>
            </div>
          }
        >
          <OrderDetails order={open} />
        </Dialog>
      )}
      {memoFor && <Memo order={memoFor} onClose={() => setMemoFor(null)} />}
    </div>
  );
}

function OrderCard({ order, busy, onOpen, onMove, onNoAnswer }: { order: OwnerOrder; busy: boolean; onOpen: () => void; onMove: (to: OrderStatus) => void; onNoAnswer: () => void }) {
  const [first, ...others] = order.items;
  const missed = missedCalls(order);
  const calling = order.status === 'pending';
  const next = order.next[0];

  return (
    <li data-order={order.id} className="relative rounded-lg border border-line bg-surface p-3 text-sm hover:border-ink">
      <div className="flex items-baseline justify-between gap-2">
        {/* The button covers the whole card. */}
        <button onClick={onOpen} className="min-w-0 truncate text-left font-bold after:absolute after:inset-0" aria-label={`Open order ${order.id} of ${order.customerName}`}>
          {order.customerName}
        </button>
        <span className="shrink-0 text-xs text-muted">#{order.id}</span>
      </div>
      <p className="mt-1.5 line-clamp-2 leading-snug">
        {first && `${first.quantity > 1 ? `${first.quantity} × ` : ''}${modelName(first)}`}
        {others.length > 0 && <span className="text-muted"> and {others.length} more</span>}
      </p>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className="font-display font-bold">{taka(order.total)}</span>
        <span className="truncate text-xs text-muted">{order.district}</span>
      </div>
      {next ? <p className="mt-0.5 text-xs text-muted">{ago(order.createdAt)}</p> : <p className={`mt-1 text-xs font-semibold ${order.status === 'delivered' ? 'text-ok' : 'text-danger'}`}>{STEP_NAME[order.status]}</p>}

      {calling && (
        <a href={`tel:${order.phone}`} className="relative z-10 mt-2.5 flex items-center gap-2 rounded-lg bg-sunken px-2.5 py-2 font-semibold tabular-nums" data-plain>
          <Phone size={15} aria-hidden /> {order.phone}
        </a>
      )}
      {missed > 0 && calling && <p className="mt-2 text-xs font-semibold text-warn">No answer {missed === 1 ? 'once' : `${missed} times`}</p>}

      {next && (
        <div className="relative z-10 mt-2.5 flex gap-1.5">
          <button onClick={() => onMove(next)} disabled={busy} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-signal px-2 py-2 text-[0.8rem] font-bold text-on-signal hover:bg-signal-strong disabled:opacity-70">
            {calling ? 'Confirmed' : STEP_ACTION[next]} <ArrowRight size={14} aria-hidden />
          </button>
          {calling && (
            <button onClick={onNoAnswer} disabled={busy} title="No answer" aria-label={`Order ${order.id}: no answer`} className="flex w-10 items-center justify-center rounded-lg border border-line hover:border-ink">
              <PhoneMissed size={16} aria-hidden />
            </button>
          )}
        </div>
      )}
    </li>
  );
}

function OrderDetails({ order }: { order: OwnerOrder }) {
  return (
    <div className="space-y-6 text-sm">
      <section>
        <p className="text-lg font-bold">{order.customerName}</p>
        <a href={`tel:${order.phone}`} className="mt-1 inline-flex items-center gap-2 font-semibold text-signal-ink">
          <Phone size={15} aria-hidden /> {order.phone}
        </a>
        <p className="mt-2 leading-relaxed">
          {order.address}
          <br />
          {order.district}, {order.division}
        </p>
      </section>

      <ul className="space-y-3 border-t border-line pt-5">
        {order.items.map((i) => (
          <li key={i.productId} className="flex items-center gap-3">
            <ProductImage src={i.image} alt="" className="h-12 w-12 shrink-0 rounded-lg" />
            <span className="flex-1 leading-snug">{i.name}</span>
            <span className="whitespace-nowrap">
              {i.quantity} × {taka(i.unitPrice)}
            </span>
          </li>
        ))}
        <li className="flex justify-between text-muted">
          <span>Delivery, {order.deliveryZone === 'dhaka' ? 'inside Dhaka' : 'outside Dhaka'}</span> {taka(order.deliveryFee)}
        </li>
        <li className="flex items-baseline justify-between border-t border-line pt-3">
          <span className="font-semibold">Cash to collect</span>
          <span className="font-display text-xl font-bold">{taka(order.total)}</span>
        </li>
      </ul>

      <section className="border-t border-line pt-5">
        <h3 className="mb-3 text-base font-bold">What happened</h3>
        <ol className="space-y-2.5">
          {order.events.map((e, i) => (
            <li key={i} className="flex justify-between gap-4">
              <span>
                <span className="font-semibold">{e.kind === 'no_answer' ? 'Called, no answer' : STEP_NAME[e.kind]}</span>
                <span className="block text-muted">{e.person}</span>
              </span>
              <span className="shrink-0 text-muted">{dayAndTime(e.at)}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
