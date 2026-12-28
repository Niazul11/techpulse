import { FormEvent, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import type { Product, ProductChange } from '../../types';
import { CATEGORIES } from '../../data/categories';
import { button, Dialog, ErrorText, Field, inputClass, ProductImage, Segmented } from '../../components/ui';
import { dayAndTime, taka } from '../../lib/format';
import { searchProducts } from '../../lib/search';
import { changePrice, changeStock, loadChanges, StockReason } from '../../lib/store';
import { useToast } from '../../lib/toast';

const LOW = 3;
const REASONS: { value: StockReason; label: string; ask: string }[] = [
  { value: 'delivery', label: 'New stock', ask: 'How many pieces came in?' },
  { value: 'damaged', label: 'Damaged', ask: 'How many pieces are damaged?' },
  { value: 'counted', label: 'Counted', ask: 'How many are on the shelf now?' },
];
const REASON_NAME: Record<string, string> = {
  sold: 'Sold',
  cancelled: 'Order cancelled',
  returned: 'Came back from a customer',
  delivery: 'New stock came in',
  damaged: 'Damaged',
  counted: 'Counted again',
  'new price': 'New price',
};

export default function Stock({ products, loading, onChange }: { products: Product[]; loading: boolean; onChange: () => Promise<void> }) {
  const [text, setText] = useState('');
  const [onlyLow, setOnlyLow] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const low = products.filter((p) => p.stock <= LOW);
  const shown = searchProducts(onlyLow ? low : products, text);
  const open = products.find((p) => p.id === openId);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold">
          Stock and prices
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={() => setOnlyLow(!onlyLow)} aria-pressed={onlyLow} className={`${button.secondary} ${onlyLow ? 'border-ink ring-1 ring-ink' : ''}`}>
            Running out ({low.length})
          </button>
          <label className="relative">
            <span className="sr-only">Find a product</span>
            <Search size={17} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden />
            <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Find a product" className={`${inputClass} w-64 pl-9`} />
          </label>
        </div>
      </div>

      <div className="mt-6 relative overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full md:min-w-[720px] text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th className="px-2.5 md:px-5 py-3 font-medium">Product</th>
              <th className="px-2.5 md:px-5 py-3 font-medium max-md:hidden">Category</th>
              <th className="px-2.5 md:px-5 py-3 text-right font-medium">Price</th>
              <th className="px-2.5 md:px-5 py-3 text-right font-medium">In stock</th>
              <th className="px-2.5 md:px-5 py-3">
                <span className="sr-only">Change</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id} className="border-t border-line hover:bg-canvas">
                <td className="px-2.5 md:px-5 py-2.5">
                  <span className="flex items-center gap-3">
                    <ProductImage src={p.images?.[0]} alt="" className="h-11 w-11 shrink-0 rounded-lg max-sm:hidden" />
                    <span className="line-clamp-3 max-w-md sm:line-clamp-2 font-medium">{p.name}</span>
                  </span>
                </td>
                <td className="px-2.5 md:px-5 py-2.5 whitespace-nowrap text-muted max-md:hidden">{CATEGORIES.find((c) => c.slug === p.category)?.name}</td>
                <td className="px-2.5 md:px-5 py-2.5 text-right font-semibold tabular-nums">{taka(p.price)}</td>
                <td className={`px-2.5 md:px-5 py-2.5 text-right font-semibold tabular-nums ${p.stock === 0 ? 'text-danger' : p.stock <= LOW ? 'text-warn' : ''}`}>
                  {p.stock === 0 ? 'Sold out' : p.stock}
                </td>
                <td className="px-2.5 md:px-5 py-2.5 text-right">
                  <button onClick={() => setOpenId(p.id)} className={`${button.secondary} py-2 max-sm:px-3`} aria-label={`Change ${p.name}`}>
                    Change
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="border-t border-line px-5 py-10 text-center text-muted">{loading ? 'Loading products' : 'No products match.'}</p>}
      </div>

      {open && <ProductDialog key={open.id} product={open} onClose={() => setOpenId(null)} onChange={onChange} />}
    </div>
  );
}

function ProductDialog({ product, onClose, onChange }: { product: Product; onClose: () => void; onChange: () => Promise<void> }) {
  const [reason, setReason] = useState<StockReason>('delivery');
  const [pieces, setPieces] = useState('');
  const [price, setPrice] = useState(String(product.price));
  const [changes, setChanges] = useState<ProductChange[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const readChanges = () => loadChanges(product.id).then(setChanges);
  useEffect(() => {
    readChanges().catch((err) => setError(err.message));
  }, []);

  async function save(work: () => Promise<unknown>, message: string) {
    setError('');
    setBusy(true);
    try {
      await work();
      toast(message);
      setPieces('');
      await Promise.all([onChange(), readChanges()]);
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  const amount = Number(pieces);
  const change = reason === 'delivery' ? amount : reason === 'damaged' ? -amount : amount - product.stock;

  function saveStock(e: FormEvent) {
    e.preventDefault();
    if (change === 0) return setError('That is the number you already have.');
    save(() => changeStock(product.id, change, reason), `Stock is now ${product.stock + change}`);
  }

  function savePrice(e: FormEvent) {
    e.preventDefault();
    save(() => changePrice(product.id, Number(price)), `Price is now ${taka(Number(price))}`);
  }

  return (
    <Dialog title="Stock and price" placement="right" onClose={onClose}>
      <div className="flex items-center gap-4">
        <ProductImage src={product.images?.[0]} alt="" className="h-20 w-20 shrink-0 rounded-xl" />
        <div>
          <p className="leading-snug font-semibold">{product.name}</p>
          <p className="mt-1 text-sm">
            <span className="font-bold">{product.stock}</span> in stock, {taka(product.price)}
          </p>
        </div>
      </div>
      <div className="mt-4">
        <ErrorText message={error} />
      </div>

      <form onSubmit={saveStock} className="mt-5 border-t border-line pt-5">
        <Segmented<StockReason> legend="Change the stock" value={reason} onChange={setReason} options={REASONS} />
        <div className="mt-4 flex items-end gap-2">
          <div className="flex-1">
            <Field label={REASONS.find((r) => r.value === reason)!.ask}>
              <input className={inputClass} type="number" min={reason === 'counted' ? 0 : 1} max={reason === 'damaged' ? product.stock : 1000} step={1} required value={pieces} onChange={(e) => setPieces(e.target.value)} />
            </Field>
          </div>
          <button disabled={busy} className={`${button.primary} h-11`}>
            Save stock
          </button>
        </div>
        <p className="mt-2 min-h-5 text-sm text-muted" aria-live="polite">
          {pieces !== '' && change !== 0 && `${product.stock} now, ${product.stock + change} after saving`}
        </p>
      </form>

      <form onSubmit={savePrice} className="mt-4 flex items-end gap-2 border-t border-line pt-5">
        <div className="flex-1">
          <Field label="Price in taka">
            <input className={inputClass} type="number" min={1} step={1} required value={price} onChange={(e) => setPrice(e.target.value)} />
          </Field>
        </div>
        <button disabled={busy || Number(price) === product.price} className={`${button.secondary} h-11`}>
          Save price
        </button>
      </form>

      <section className="mt-6 border-t border-line pt-5">
        <h3 className="text-base font-bold">Why the stock is {product.stock}</h3>
        {changes?.length === 0 && <p className="mt-2 text-sm text-muted">Nothing has changed yet.</p>}
        <ol className="mt-1 divide-y divide-line text-sm">
          {changes?.map((c, i) => (
            <li key={i} className="flex items-center gap-4 py-2.5">
              <span className={`w-16 shrink-0 font-display font-bold tabular-nums ${c.kind === 'price' ? 'text-muted' : c.change > 0 ? 'text-ok' : 'text-danger'}`}>
                {c.kind === 'price' ? '৳' : `${c.change > 0 ? '+' : '−'}${Math.abs(c.change)}`}
              </span>
              <span className="flex-1">
                <span className="block font-medium">{REASON_NAME[c.reason] ?? c.reason}</span>
                <span className="text-muted">
                  {dayAndTime(c.at)}
                  {c.person ? `, ${c.person}` : ''}
                </span>
              </span>
              <span className="shrink-0 text-muted">{c.kind === 'price' ? taka(c.now) : `${c.now} left`}</span>
            </li>
          ))}
        </ol>
      </section>
    </Dialog>
  );
}
