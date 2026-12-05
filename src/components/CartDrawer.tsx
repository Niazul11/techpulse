import { Minus, Plus, Trash2, X } from 'lucide-react';
import { useCart } from '../lib/cart';
import { taka } from '../lib/format';

export default function CartDrawer({ onClose, onCheckout }: { onClose: () => void; onCheckout: () => void }) {
  const { items, subtotal, setQuantity, remove } = useCart();

  return (
    <div className="fixed inset-0 z-50 bg-black/40" onClick={onClose}>
      <aside
        className="ml-auto flex h-full w-full max-w-md flex-col bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
        aria-label="Cart"
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">Your cart</h2>
          <button onClick={onClose} className="rounded p-1 text-gray-500 hover:bg-gray-100" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {items.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">Your cart is empty.</p>
        ) : (
          <ul className="flex-1 divide-y divide-gray-100 overflow-y-auto px-5">
            {items.map(({ product, quantity }) => (
              <li key={product.id} className="flex gap-3 py-4">
                <img src={product.images?.[0]} alt="" className="h-16 w-16 rounded-lg bg-gray-50 object-cover" />
                <div className="flex-1">
                  <p className="line-clamp-2 text-sm text-gray-900">{product.name}</p>
                  <p className="mt-1 text-sm font-medium text-gray-900">{taka(product.price * quantity)}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button onClick={() => setQuantity(product.id, quantity - 1)} className="rounded border border-gray-300 p-1" aria-label="Decrease">
                      <Minus size={14} />
                    </button>
                    <span className="w-6 text-center text-sm">{quantity}</span>
                    <button onClick={() => setQuantity(product.id, quantity + 1)} className="rounded border border-gray-300 p-1" aria-label="Increase">
                      <Plus size={14} />
                    </button>
                    <button onClick={() => remove(product.id)} className="ml-auto p-1 text-gray-400 hover:text-red-600" aria-label="Remove">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        {items.length > 0 && (
          <div className="border-t border-gray-100 p-5">
            <div className="mb-3 flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-semibold text-gray-900">{taka(subtotal)}</span>
            </div>
            <button onClick={onCheckout} className="w-full rounded-lg bg-blue-700 py-2.5 text-sm font-medium text-white hover:bg-blue-800">
              Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
