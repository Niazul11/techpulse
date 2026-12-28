import { FormEvent, useEffect, useState } from 'react';
import { Banknote, CircleCheck, LogIn, ShoppingBag } from 'lucide-react';
import type { CheckoutDetails, DeliveryZone } from '../types';
import { DELIVERY_FEE, DIVISIONS } from '../data/categories';
import { useAuth } from '../lib/auth';
import { useCart } from '../lib/cart';
import { placeOrder } from '../lib/store';
import { taka } from '../lib/format';
import { links } from '../lib/router';
import { button, EmptyState, ErrorText, Field, inputClass, ProductImage } from '../components/ui';

const ZONES: { value: DeliveryZone; label: string; detail: string }[] = [
  { value: 'dhaka', label: 'Inside Dhaka', detail: `${taka(DELIVERY_FEE.dhaka)}, 1 to 2 days` },
  { value: 'outside', label: 'Outside Dhaka', detail: `${taka(DELIVERY_FEE.outside)}, 3 to 5 days` },
];

export default function CheckoutPage({ onSignIn, onStockChange }: { onSignIn: () => void; onStockChange: () => Promise<void> }) {
  const { user } = useAuth();
  const { items, subtotal, clear } = useCart();
  const [form, setForm] = useState<CheckoutDetails>({
    fullName: user?.name ?? '',
    phone: '',
    address: '',
    district: '',
    division: 'Dhaka',
    deliveryZone: 'dhaka',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [placed, setPlaced] = useState<{ id: number; total: number } | null>(null);
  const set = (key: keyof CheckoutDetails) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  // After a page refresh the customer is known a moment later than the form, so fill in the name then.
  useEffect(() => {
    if (user) setForm((current) => (current.fullName ? current : { ...current, fullName: user.name }));
  }, [user]);

  const deliveryFee = DELIVERY_FEE[form.deliveryZone];

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!/^01\d{9}$/.test(form.phone.replace(/\D/g, '').slice(-11))) {
      setError('Enter an 11-digit mobile number that starts with 01.');
      return;
    }
    setSaving(true);
    try {
      const order = await placeOrder(
        form,
        items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
      );
      clear();
      setPlaced(order);
      onStockChange().catch(() => {}); // the order is placed; old stock numbers on screen do no harm
      requestAnimationFrame(() => document.getElementById('page-title')?.focus());
    } catch (err) {
      setError((err as Error).message);
      await onStockChange().catch(() => {}); // an item may have sold out, so show the current stock
      setSaving(false);
    }
  }

  const heading = (text: string, hidden = false) => (
    <h1 id="page-title" tabIndex={-1} className={hidden ? 'sr-only' : 'text-3xl font-bold sm:text-4xl'}>
      {text}
    </h1>
  );

  if (placed) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <CircleCheck size={48} className="mx-auto text-ok" aria-hidden />
        <div className="mt-4">{heading(`Order #${placed.id} placed`)}</div>
        <p className="mt-3 text-muted">
          We will call you before delivery. Please keep {taka(placed.total)} ready to pay in cash when the parcel arrives.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={links.orders} className={button.primary} data-plain>
            View my orders
          </a>
          <a href={links.shop} className={button.secondary} data-plain>
            Continue shopping
          </a>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        {heading('Checkout', true)}
        <EmptyState icon={<LogIn size={22} />} title="Sign in to place your order">
          <p>Your cart is saved. After signing in you can finish your order.</p>
          <button onClick={onSignIn} className={`${button.primary} mt-4`}>
            Sign in
          </button>
        </EmptyState>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        {heading('Checkout', true)}
        <EmptyState icon={<ShoppingBag size={22} />} title="Your cart is empty">
          <a href={links.shop} className={`${button.primary} mt-4`} data-plain>
            Browse products
          </a>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {heading('Checkout')}

      <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-7" aria-labelledby="address-title">
            <h2 id="address-title" className="text-xl font-bold">
              Delivery address
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Full name">
                <input className={inputClass} value={form.fullName} onChange={set('fullName')} autoComplete="name" required />
              </Field>
              <Field label="Mobile number" hint="We call this number before delivery.">
                <input className={inputClass} value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" required />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Address">
                  <input className={inputClass} value={form.address} onChange={set('address')} autoComplete="street-address" placeholder="House, road, area" required />
                </Field>
              </div>
              <Field label="District">
                <input className={inputClass} value={form.district} onChange={set('district')} placeholder="e.g. Gazipur" required />
              </Field>
              <Field label="Division">
                <select className={inputClass} value={form.division} onChange={set('division')}>
                  {DIVISIONS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </Field>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-7">
            <fieldset>
              <legend className="font-display text-xl font-bold">Delivery area</legend>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {ZONES.map((z) => (
                  <label
                    key={z.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-signal ${
                      form.deliveryZone === z.value ? 'border-signal bg-signal-soft' : 'border-line hover:border-signal/50'
                    }`}
                  >
                    <input type="radio" name="zone" className="mt-1 accent-signal" checked={form.deliveryZone === z.value} onChange={() => setForm({ ...form, deliveryZone: z.value })} />
                    <span>
                      <span className="block font-semibold">{z.label}</span>
                      <span className="text-sm text-muted">{z.detail}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 flex items-start gap-3 rounded-xl bg-sunken p-4">
              <Banknote size={20} className="mt-0.5 shrink-0 text-signal-ink" aria-hidden />
              <p className="text-sm">
                <span className="font-semibold">Cash on delivery.</span> <span className="text-muted">You pay the delivery person when your order arrives.</span>
              </p>
            </div>
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-line bg-surface p-5 sm:p-6 lg:sticky lg:top-32" aria-labelledby="summary-title">
          <h2 id="summary-title" className="text-xl font-bold">
            Order summary
          </h2>
          <ul className="mt-4 space-y-3">
            {items.map(({ product, quantity }) => (
              <li key={product.id} className="flex gap-3 text-sm">
                <ProductImage src={product.images?.[0]} alt="" className="h-12 w-12 shrink-0 rounded-lg" />
                <span className="line-clamp-2 flex-1">
                  {product.name} <span className="text-muted">× {quantity}</span>
                </span>
                <span className="font-semibold">{taka(product.price * quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd>{taka(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Delivery</dt>
              <dd>{taka(deliveryFee)}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-line pt-3">
              <dt className="font-semibold">Total</dt>
              <dd className="font-display text-2xl font-bold">{taka(subtotal + deliveryFee)}</dd>
            </div>
          </dl>
          <div className="mt-5 space-y-3">
            <ErrorText message={error} />
            <button type="submit" disabled={saving} className={`${button.primary} h-12 w-full text-base`}>
              {saving ? 'Placing order...' : 'Place order'}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
