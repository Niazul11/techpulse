import { useEffect, useState } from 'react';
import type { Order, OrderStatus } from '../types';
import { useAuth } from '../lib/auth';
import { loadMyOrders } from '../lib/store';
import { shortDate, taka } from '../lib/format';

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-violet-100 text-violet-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-200 text-gray-700',
};

export default function Orders({ onSignIn }: { onSignIn: () => void }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    loadMyOrders()
      .then(setOrders)
      .catch((err) => setError(err.message));
  }, [user]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">My orders</h1>

      {!user ? (
        <SignInPrompt text="Sign in to see your orders." onSignIn={onSignIn} />
      ) : error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : !orders ? (
        <p className="text-sm text-gray-500">Loading...</p>
      ) : orders.length === 0 ? (
        <p className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">You have not placed any orders yet.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-gray-900">Order #{order.id}</p>
                  <p className="text-xs text-gray-500">Placed on {shortDate(order.createdAt)}</p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_STYLE[order.status] ?? STATUS_STYLE.pending}`}>
                  {order.status}
                </span>
              </div>
              <ul className="mt-4 space-y-2">
                {order.items.map((item) => (
                  <li key={item.productId} className="flex items-center gap-3 text-sm">
                    <img src={item.image ?? undefined} alt="" className="h-10 w-10 rounded bg-gray-50 object-cover" />
                    <span className="flex-1 text-gray-800">{item.name}</span>
                    <span className="text-gray-500">
                      {item.quantity} × {taka(item.unitPrice)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-right text-sm font-semibold text-gray-900">Delivery {taka(order.deliveryFee)} · Total {taka(order.total)} (cash on delivery)</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SignInPrompt({ text, onSignIn }: { text: string; onSignIn: () => void }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
      <p className="text-sm text-gray-600">{text}</p>
      <button onClick={onSignIn} className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800">
        Sign in
      </button>
    </div>
  );
}
