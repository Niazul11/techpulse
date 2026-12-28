import { ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../lib/cart';
import { taka } from '../lib/format';
import { links } from '../lib/router';
import { button, Dialog, EmptyState, ProductImage, Stepper } from './ui';

export default function CartDrawer({ onClose, onCheckout }: { onClose: () => void; onCheckout: () => void }) {
  const { items, count, subtotal, setQuantity, remove } = useCart();

  return (
    <Dialog
      title={count > 0 ? `Your cart (${count})` : 'Your cart'}
      onClose={onClose}
      placement="right"
      footer={
        items.length > 0 && (
          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted">Subtotal</span>
              <span className="font-display text-2xl font-bold">{taka(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-muted">Delivery charge is added at checkout.</p>
            <button onClick={onCheckout} className={`${button.primary} mt-4 h-12 w-full text-base`}>
              Go to checkout
            </button>
          </div>
        )
      }
    >
      {items.length === 0 ? (
        <EmptyState icon={<ShoppingBag size={22} />} title="Your cart is empty">
          <p>Products you add will show up here.</p>
          <button onClick={onClose} className={`${button.secondary} mt-4`}>
            Keep shopping
          </button>
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line">
          {items.map(({ product, quantity }) => (
            <li key={product.id} className="flex gap-4 py-4 first:pt-0">
              <ProductImage src={product.images?.[0]} alt="" className="h-20 w-20 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1">
                <a href={links.product(product.id)} onClick={onClose} className="line-clamp-2 text-sm font-semibold hover:text-signal-ink" data-plain>
                  {product.name}
                </a>
                <p className="mt-1 text-sm text-muted">{taka(product.price)} each</p>
                <div className="mt-2 flex items-center justify-between">
                  <Stepper value={quantity} max={product.stock} onChange={(n) => setQuantity(product.id, n)} label={product.name} />
                  <button onClick={() => remove(product.id)} className={`${button.icon} text-muted hover:text-danger`} aria-label={`Remove ${product.name}`}>
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}
