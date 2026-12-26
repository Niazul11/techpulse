import { Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '../types';
import { links } from '../lib/router';
import { modelName } from '../lib/versions';
import { discountPercent, Price, ProductImage, StockNote } from './ui';

interface Props {
  product: Product;
  versions?: number;
  saved: boolean;
  onToggleSave: () => void;
  onAdd: () => void;
}

export default function ProductCard({ product, versions = 1, saved, onToggleSave, onAdd }: Props) {
  const discount = discountPercent(product);

  return (
    <article className="reveal group relative flex w-full flex-col rounded-2xl border border-line bg-surface p-3 transition-shadow duration-300 hover:border-signal/60 hover:shadow-lg hover:shadow-signal/10">
      <div className="relative overflow-hidden rounded-xl">
        <ProductImage src={product.images?.[0]} alt="" productId={product.id} className="aspect-square w-full transition-transform duration-300 group-hover:scale-105" />
        {discount > 0 && (
          <span className="absolute top-2 left-2 rounded-md bg-spark px-1.5 py-0.5 text-xs font-bold text-on-spark">
            {discount}% off
          </span>
        )}
      </div>

      <button
        onClick={onToggleSave}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        className="absolute top-5 right-5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-ink shadow-sm hover:text-danger"
      >
        <Heart size={18} className={saved ? 'fill-danger text-danger' : ''} />
      </button>

      <div className="flex flex-1 flex-col px-1 pt-3">
        <p className="text-xs font-medium text-muted">{product.brand}</p>
        <h3 className="mt-0.5 line-clamp-2 font-sans text-sm leading-snug font-semibold">
          {/* The link covers the whole card, so the card is easy to tap. */}
          <a href={links.product(product.id)} data-plain className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-signal">
            {versions > 1 ? modelName(product) : product.name}
          </a>
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2">
          <StockNote stock={product.stock} />
          {versions > 1 && <span className="text-sm text-muted">{versions} versions</span>}
        </div>
        <div className="mt-auto pt-3">
          <Price product={product} />
        </div>
      </div>

      <button
        onClick={onAdd}
        disabled={product.stock <= 0}
        className="relative z-10 mt-3 flex items-center justify-center gap-2 rounded-[10px] border border-signal/30 bg-signal-soft py-2.5 text-sm font-semibold text-signal hover:bg-signal hover:text-on-signal disabled:cursor-not-allowed disabled:border-line disabled:bg-sunken disabled:text-muted"
      >
        <ShoppingBag size={16} aria-hidden />
        {product.stock > 0 ? 'Add to cart' : 'Out of stock'}
        <span className="sr-only">: {product.name}</span>
      </button>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-3" aria-hidden>
      <div className="skeleton aspect-square rounded-xl bg-sunken" />
      <div className="skeleton mt-3 h-3 w-1/3 rounded bg-sunken" />
      <div className="skeleton mt-2 h-4 w-4/5 rounded bg-sunken" />
      <div className="skeleton mt-5 h-5 w-2/5 rounded bg-sunken" />
      <div className="skeleton mt-3 h-10 rounded-[10px] bg-sunken" />
    </div>
  );
}
