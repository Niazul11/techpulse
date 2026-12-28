// Search with products and prices while typing. Arrow keys move through the list, Enter opens.
import { useEffect, useId, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import type { Product } from '../types';
import { CATEGORIES } from '../data/categories';
import { taka } from '../lib/format';
import { links, navigate } from '../lib/router';
import { searchProducts } from '../lib/search';
import { modelName, onePerModel } from '../lib/versions';
import { ProductImage } from './ui';

export default function SearchBox({ products, applied }: { products: Product[]; applied: string }) {
  const [text, setText] = useState(applied);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLFormElement>(null);
  const listId = useId();

  useEffect(() => setText(applied), [applied]);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('focusin', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('focusin', close);
    };
  }, [open]);

  const query = text.trim();
  const found = query ? onePerModel(searchProducts(products, query)) : [];
  const category = query.length > 1 ? CATEGORIES.find((c) => c.name.toLowerCase().includes(query.toLowerCase())) : undefined;
  const options = [
    ...(category ? [{ link: links.category(category.slug), row: <span className="py-1 font-semibold">All {category.name.toLowerCase()}</span> }] : []),
    ...found.slice(0, 6).map((p) => ({
      link: links.product(p.id),
      row: (
        <>
          <ProductImage src={p.images?.[0]} alt="" className="h-11 w-11 shrink-0 rounded-lg" />
          <span className="min-w-0 flex-1 truncate font-medium">{modelName(p)}</span>
          <span className={p.stock > 0 ? 'font-semibold' : 'text-muted'}>{p.stock > 0 ? taka(p.price) : 'Out of stock'}</span>
        </>
      ),
    })),
    ...(found.length > 6 ? [{ link: links.search(query), row: <span className="py-1 font-semibold text-signal-ink">See all {found.length} results</span> }] : []),
  ];
  const showing = open && query !== '';

  function go(link: string) {
    setOpen(false);
    setActive(-1);
    setText(link === links.search(query) ? query : '');
    navigate(link);
  }

  return (
    <form
      ref={box}
      role="search"
      className="relative w-full"
      onSubmit={(e) => {
        e.preventDefault();
        go(options[active]?.link ?? (query ? links.search(query) : links.shop));
      }}
    >
      <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" aria-hidden />
      <input
        type="search"
        role="combobox"
        aria-label="Search products"
        aria-expanded={showing}
        aria-controls={listId}
        aria-activedescendant={showing && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        value={text}
        placeholder="Search phones, laptops, brands"
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setText(e.target.value);
          setActive(-1);
          setOpen(true);
          if (!e.target.value && applied) navigate(links.shop);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
          if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || options.length === 0) return;
          e.preventDefault();
          setOpen(true);
          setActive((active + (e.key === 'ArrowDown' ? 1 : active < 0 ? 0 : -1) + options.length) % options.length);
        }}
        className="h-11 w-full rounded-lg border border-line bg-surface pr-4 pl-10 text-[0.95rem] text-ink placeholder:text-muted"
      />
      {showing && (
        <ul id={listId} role="listbox" aria-label="Search suggestions" className="rise-fast absolute inset-x-0 top-full z-50 mt-1.5 rounded-xl border border-line bg-surface p-1.5 text-sm text-ink shadow-xl">
          {options.map((o, i) => (
            <li
              key={o.link}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(o.link)}
              className={`flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-1.5 ${i === active ? 'bg-sunken' : ''}`}
            >
              {o.row}
            </li>
          ))}
          {options.length === 0 && <li className="px-2.5 py-3 text-muted">Nothing found for “{query}”. Try a brand, such as Samsung.</li>}
        </ul>
      )}
    </form>
  );
}
