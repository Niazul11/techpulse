import { useEffect, useState } from 'react';
import { LogIn, Package } from 'lucide-react';
import type { Order, OrderStatus } from '../types';
import { useAuth } from '../lib/auth';
import { cancelOrder, loadMyOrders } from '../lib/store';
import { shortDate, taka } from '../lib/format';
import { links } from '../lib/router';
import { useToast } from '../lib/toast';
import { button, EmptyState, ErrorText, ProductImage } from '../components/ui';

const STATUS: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: 'Order received', className: 'bg-spark/25 text-ink' },
  processing: { label: 'Packing', className: 'bg-signal-soft text-signal' },
  shipped: { label: 'On the way', className: 'bg-signal-soft text-signal' },
  delivered: { label: 'Delivered', className: 'bg-ok/15 text-ok' },
  cancelled: { label: 'Cancelled', className: 'bg-sunken text-muted' },
};

export default function Orders({ onSignIn, onCancelled }: { onSignIn: () => void; onCancelled: () => Promise<void> }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState('');
  const toast = useToast();

  async function cancel(order: Order) {
    if (!window.confirm(`Cancel order #${order.id}?`)) return;
    try {
      await cancelOrder(order.id);
      toast(`Order #${order.id} cancelled`);
    } catch (err) {
      toast((err as Error).message);
    }
    // Read the orders again, so the status on screen is the one in the database.
    loadMyOrders().then(setOrders).catch((err) => setError(err.message));
    onCancelled().catch(() => {});
  }

  useEffect(() => {
    if (!user) return;
    loadMyOrders()
      .then(setOrders)
      .catch((err) => setError(err.message));
  }, [user]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold sm:text-4xl">
        My orders
      </h1>

      <div className="mt-6">
        {!user ? (
          <SignInPrompt text="Sign in to see your orders." onSignIn={onSignIn} />
        ) : error ? (
          <ErrorText message={error} />
        ) : !orders ? (
          <p className="text-muted">Loading your orders</p>
        ) : orders.length === 0 ? (
          <EmptyState icon={<Package size={22} />} title="No orders yet">
            <p>When you place an order, you can follow it here.</p>
            <a href={links.shop} className={`${button.primary} mt-4`} data-plain>
              Start shopping
            </a>
          </EmptyState>
        ) : (
          <ul className="space-y-4">
            {orders.map((order) => {
              const status = STATUS[order.status] ?? STATUS.pending;
              return (
                <li key={order.id} className="rounded-2xl border border-line bg-surface">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                    <div>
                      <h2 className="font-sans text-base font-bold">Order #{order.id}</h2>
                      <p className="text-sm text-muted">
                        Placed on {shortDate(order.createdAt)}, delivery to {order.district}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-sm font-semibold ${status.className}`}>{status.label}</span>
                  </div>
                  <ul className="space-y-3 px-5 py-4">
                    {order.items.map((item) => (
                      <li key={item.productId} className="flex items-center gap-3 text-sm">
                        <ProductImage src={item.image} alt="" className="h-12 w-12 shrink-0 rounded-lg" />
                        <a href={links.product(item.productId)} className="flex-1 hover:text-signal" data-plain>
                          {item.name}
                        </a>
                        <span className="text-muted">
                          {item.quantity} × {taka(item.unitPrice)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap justify-between gap-2 rounded-b-2xl bg-sunken px-5 py-3 text-sm">
                    <span className="text-muted">Cash on delivery, delivery {taka(order.deliveryFee)}</span>
                    <span className="font-semibold">Total {taka(order.total)}</span>
                  </div>
                  {order.status === 'pending' && (
                    <div className="border-t border-line px-5 py-3 text-right">
                      <button onClick={() => cancel(order)} className={button.quiet} aria-label={`Cancel order ${order.id}`}>
                        Cancel order
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export function SignInPrompt({ text, onSignIn }: { text: string; onSignIn: () => void }) {
  return (
    <EmptyState icon={<LogIn size={22} />} title={text}>
      <button onClick={onSignIn} className={`${button.primary} mt-4`}>
        Sign in
      </button>
    </EmptyState>
  );
}
