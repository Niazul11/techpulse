// A product as one line of the list view: more facts than the card, and easy to read from top to bottom.
import { Check, Columns2, Heart, ShoppingBag } from 'lucide-react';
import { specLabel } from '../lib/format';
import { links } from '../lib/router';
import { specsOf } from '../lib/specs';
import { modelName } from '../lib/versions';
import type { ProductCardProps } from './ProductCard';
import { button, discountPercent, Price, ProductImage, StockNote } from './ui';

export default function ProductRow({ product, versions = 1, saved, onToggleSave, onAdd, compared = false, onToggleCompare }: ProductCardProps) {
  const discount = discountPercent(product);
  const square = 'flex h-10 w-10 items-center justify-center rounded-lg border';

  return (
    <article className="group relative flex w-full items-center gap-5 p-3 pr-5 hover:bg-canvas">
      <span className="block h-32 w-32 shrink-0 overflow-hidden rounded-lg">
        <ProductImage src={product.images?.[0]} alt="" productId={product.id} className="h-full w-full transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-[1.05]" />
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="font-sans text-base leading-snug font-semibold tracking-normal">
          {/* The link covers the whole row. */}
          <a href={links.product(product.id)} data-plain className="after:absolute after:inset-0">
            {versions > 1 ? modelName(product) : product.name}
          </a>
        </h3>
        <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          {specsOf(product).slice(0, 4).map(([key, value]) => (
            <div key={key} className="flex min-w-0 gap-2">
              <dt className="shrink-0 text-muted">{specLabel(key)}</dt>
              <dd className="truncate" title={value}>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 flex gap-3 text-sm">
          <StockNote stock={product.stock} />
          {versions > 1 && <span className="text-muted">{versions} versions</span>}
        </p>
      </div>

      <div className="flex w-52 shrink-0 flex-col items-end gap-3 text-right">
        <div>
          <Price product={product} />
          {discount > 0 && <p className="text-sm font-semibold text-signal-ink">{discount}% off</p>}
        </div>
        <div className="relative z-10 flex gap-2">
          <button onClick={onToggleSave} aria-pressed={saved} aria-label={`Save ${product.name}`} title="Save" className={`${square} border-line hover:border-ink`}>
            <Heart size={17} className={saved ? 'fill-danger text-danger' : ''} aria-hidden />
          </button>
          {onToggleCompare && (
            <button onClick={onToggleCompare} aria-pressed={compared} aria-label={`Compare ${product.name}`} title="Compare" className={`${square} ${compared ? 'border-ink bg-ink text-surface' : 'border-line hover:border-ink'}`}>
              {compared ? <Check size={17} aria-hidden /> : <Columns2 size={17} aria-hidden />}
            </button>
          )}
          <button onClick={onAdd} disabled={product.stock <= 0} aria-label={`Add ${product.name} to cart`} className={`${button.primary} h-10 px-3 whitespace-nowrap`}>
            <ShoppingBag size={16} aria-hidden /> {product.stock > 0 ? 'Add' : 'Sold out'}
          </button>
        </div>
      </div>
    </article>
  );
}
