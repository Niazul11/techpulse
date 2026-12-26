import { useState } from 'react';
import { Banknote, ChevronRight, Heart, PackageX, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import type { Product } from '../types';
import { CATEGORIES } from '../data/categories';
import { specLabel, taka } from '../lib/format';
import { links } from '../lib/router';
import { versionName } from '../lib/versions';
import ProductCard from '../components/ProductCard';
import { button, discountPercent, EmptyState, Price, ProductImage, Stepper, StockNote } from '../components/ui';

interface Props {
  product?: Product;
  loading: boolean;
  versions: Product[];
  related: Product[];
  savedIds: string[];
  onToggleSave: (p: Product) => void;
  onAdd: (p: Product, quantity?: number) => void;
}

export default function ProductPage({ product, loading, versions, related, savedIds, onToggleSave, onAdd }: Props) {
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  if (loading) return <div className="mx-auto max-w-7xl px-4 py-16 text-muted">Loading product</div>;
  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 id="page-title" tabIndex={-1} className="sr-only">
          Product not found
        </h1>
        <EmptyState icon={<PackageX size={22} />} title="This product is no longer available">
          <a href={links.shop} className={`${button.primary} mt-4`} data-plain>
            Browse all products
          </a>
        </EmptyState>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [''];
  const category = CATEGORIES.find((c) => c.slug === product.category);
  const saved = savedIds.includes(product.id);
  const saving = discountPercent(product) > 0 ? product.mrp! - product.price : 0;
  const specs = Object.entries(product.specs ?? {}).filter(([, v]) => v) as [string, string][];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
          <li>
            <a href={links.shop} className="hover:text-ink">
              Home
            </a>
          </li>
          <ChevronRight size={14} aria-hidden />
          {category && (
            <>
              <li>
                <a href={links.category(category.slug)} className="hover:text-ink">
                  {category.name}
                </a>
              </li>
              <ChevronRight size={14} aria-hidden />
            </>
          )}
          <li aria-current="page" className="line-clamp-1 max-w-[60vw] text-ink">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <ProductImage src={images[imageIndex]} alt={product.name} productId={product.id} className="aspect-square w-full rounded-3xl border border-line" />
          {images.length > 1 && (
            <div className="mt-3 flex gap-3" role="group" aria-label="Product pictures">
              {images.map((src, i) => (
                <button
                  key={src + i}
                  onClick={() => setImageIndex(i)}
                  aria-pressed={i === imageIndex}
                  aria-label={`Picture ${i + 1} of ${images.length}`}
                  className={`overflow-hidden rounded-xl border-2 ${i === imageIndex ? 'border-signal' : 'border-transparent hover:border-line'}`}
                >
                  <ProductImage src={src} alt="" className="h-20 w-20" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-sm font-semibold text-signal">{product.brand}</p>
          <h1 id="page-title" tabIndex={-1} className="mt-1 text-3xl leading-tight font-bold sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Price product={product} size="lg" />
            {saving > 0 && <span className="rounded-md bg-spark px-2 py-0.5 text-sm font-bold text-on-spark">Save {taka(saving)}</span>}
          </div>
          <div className="mt-2">
            <StockNote stock={product.stock} />
          </div>

          <p className="mt-5 max-w-prose leading-relaxed text-muted">{product.description}</p>

          {versions.length > 1 && (
            <nav className="mt-6" aria-labelledby="versions-title">
              <h2 id="versions-title" className="font-sans text-sm font-semibold">
                Choose a version
              </h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {versions.map((v) => (
                  <li key={v.id}>
                    <a
                      href={links.product(v.id)}
                      data-plain
                      aria-current={v.id === product.id ? 'true' : undefined}
                      className={`block rounded-[10px] border px-3.5 py-2 text-sm ${v.id === product.id ? 'border-signal bg-signal-soft text-signal' : 'border-line bg-surface hover:border-signal'}`}
                    >
                      <span className="block font-semibold">{versionName(v)}</span>
                      <span className="block text-xs text-muted">{v.stock > 0 ? taka(v.price) : 'Out of stock'}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {product.stock > 0 && (
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Stepper value={quantity} max={product.stock} onChange={setQuantity} label={product.name} />
              <button onClick={() => onAdd(product, quantity)} className={`${button.primary} h-12 flex-1 px-6 text-base sm:flex-none`}>
                <ShoppingBag size={18} aria-hidden /> Add to cart
              </button>
              <button
                onClick={() => onToggleSave(product)}
                aria-pressed={saved}
                className={`${button.secondary} h-12`}
              >
                <Heart size={18} className={saved ? 'fill-danger text-danger' : ''} aria-hidden />
                {saved ? 'Saved' : 'Save'}
              </button>
            </div>
          )}

          <ul className="mt-8 divide-y divide-line rounded-2xl border border-line bg-surface">
            <Perk icon={<Truck size={20} />} title="Home delivery" text="৳80 inside Dhaka, ৳150 to the rest of Bangladesh." />
            <Perk icon={<Banknote size={20} />} title="Cash on delivery" text="Pay when the product reaches you." />
            <Perk icon={<ShieldCheck size={20} />} title="Warranty" text={product.warranty || 'Brand warranty'} />
          </ul>
        </div>
      </div>

      {specs.length > 0 && (
        <section className="mt-14" aria-labelledby="specs-title">
          <h2 id="specs-title" className="text-2xl font-bold">
            Specifications
          </h2>
          <dl className="mt-4 grid overflow-hidden rounded-2xl border border-line bg-surface sm:grid-cols-2">
            {specs.map(([key, value]) => (
              <div key={key} className="flex gap-4 border-b border-line px-5 py-3.5 text-sm sm:[&:nth-last-child(-n+2)]:border-b-0">
                <dt className="w-2/5 shrink-0 text-muted">{specLabel(key)}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-14" aria-labelledby="related-title">
          <h2 id="related-title" className="text-2xl font-bold">
            More {category?.name.toLowerCase() ?? 'products'}
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {related.map((p) => (
              <li key={p.id} className="flex">
                <ProductCard product={p} saved={savedIds.includes(p.id)} onToggleSave={() => onToggleSave(p)} onAdd={() => onAdd(p)} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Perk({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <li className="flex items-start gap-4 px-5 py-4">
      <span className="mt-0.5 text-signal" aria-hidden>
        {icon}
      </span>
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block text-sm text-muted">{text}</span>
      </span>
    </li>
  );
}
