import { Heart } from 'lucide-react';
import type { Product } from '../types';
import { taka } from '../lib/format';
import { useCart } from '../lib/cart';

interface Props {
  product: Product;
  saved: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
}

export default function ProductCard({ product, saved, onToggleSave, onOpen }: Props) {
  const { add } = useCart();
  const inStock = product.stock > 0;
  const discount = product.mrp && product.mrp > product.price ? Math.round((1 - product.price / product.mrp) * 100) : 0;

  return (
    <div className="flex flex-col rounded-xl border border-gray-200 bg-white p-3 transition hover:shadow-md">
      <div className="relative">
        <button onClick={onOpen} className="block w-full overflow-hidden rounded-lg bg-gray-50">
          <img src={product.images?.[0]} alt={product.name} loading="lazy" className="aspect-square w-full object-cover" />
        </button>
        {discount > 0 && (
          <span className="absolute top-2 left-2 rounded bg-red-600 px-1.5 py-0.5 text-xs font-medium text-white">-{discount}%</span>
        )}
        <button
          onClick={onToggleSave}
          aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-2 right-2 rounded-full bg-white/90 p-1.5 shadow-sm hover:bg-white"
        >
          <Heart size={16} className={saved ? 'fill-red-500 text-red-500' : 'text-gray-600'} />
        </button>
      </div>

      <p className="mt-3 text-xs text-gray-500">{product.brand}</p>
      <button onClick={onOpen} className="line-clamp-2 text-left text-sm font-medium text-gray-900 hover:text-blue-700">
        {product.name}
      </button>

      <div className="mt-auto pt-3">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-gray-900">{taka(product.price)}</span>
          {discount > 0 && <span className="text-xs text-gray-400 line-through">{taka(product.mrp!)}</span>}
        </div>
        <button
          onClick={() => add(product)}
          disabled={!inStock}
          className="mt-2 w-full rounded-lg bg-blue-700 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:bg-gray-300"
        >
          {inStock ? 'Add to cart' : 'Out of stock'}
        </button>
      </div>
    </div>
  );
}
