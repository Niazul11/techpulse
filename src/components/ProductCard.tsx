import { Check, Columns2, Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '../types';
import { links } from '../lib/router';
import { modelName } from '../lib/versions';
import { discountPercent, Price, ProductImage, StockNote } from './ui';

export interface ProductCardProps {
  product: Product;
  versions?: number;
  saved: boolean;
  onToggleSave: () => void;
  onAdd: () => void;
  compared?: boolean;
  onToggleCompare?: () => void;
}

export default function ProductCard({ product, versions = 1, saved, onToggleSave, onAdd, compared = false, onToggleCompare }: ProductCardProps) {
  return (
    <article className="group relative flex w-full flex-col rounded-xl border border-line bg-surface p-2.5 transition-shadow duration-300 hover:shadow-[0_10px_28px_rgb(0_0_0/0.1)]">
      <div className="relative overflow-hidden rounded-xl">
        <ProductImage src={product.images?.[0]} alt="" productId={product.id} className="aspect-square w-full transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-[1.04]" />
      </div>

      <button
        onClick={onToggleSave}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 text-[#16181b] hover:text-danger"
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
          {discountPercent(product) > 0 && <span className="ml-auto text-sm font-semibold text-signal-ink">{discountPercent(product)}% off</span>}
        </div>
        <div className="mt-auto pt-3">
          <Price product={product} />
        </div>
      </div>

      <div className="relative z-10 mt-3 flex gap-2">
        <button
          onClick={onAdd}
          disabled={product.stock <= 0}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-sunken py-2.5 text-sm font-semibold hover:bg-signal hover:text-on-signal disabled:cursor-not-allowed disabled:bg-sunken disabled:text-muted"
        >
          <ShoppingBag size={16} aria-hidden />
          {product.stock > 0 ? 'Add to cart' : 'Out of stock'}
          <span className="sr-only">: {product.name}</span>
        </button>
        {onToggleCompare && (
          <button
            onClick={onToggleCompare}
            aria-pressed={compared}
            aria-label={`Compare ${product.name}`}
            title="Compare"
            className={`flex w-11 items-center justify-center rounded-lg border ${compared ? 'border-ink bg-ink text-surface' : 'border-line hover:border-ink'}`}
          >
            {compared ? <Check size={17} aria-hidden /> : <Columns2 size={17} aria-hidden />}
          </button>
        )}
      </div>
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
      <div className="skeleton mt-3 h-10 rounded-lg bg-sunken" />
    </div>
  );
}
