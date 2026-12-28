import { ReactNode, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Heart, LogOut, Package, Search, Settings, ShoppingBag, UserRound } from 'lucide-react';
import type { Product } from '../types';
import { CATEGORIES } from '../data/categories';
import { useAuth } from '../lib/auth';
import { useCart } from '../lib/cart';
import { taka } from '../lib/format';
import { links, navigate, Route } from '../lib/router';
import Logo from './Logo';
import SearchBox from './SearchBox';
import { button } from './ui';

interface Props {
  route: Route;
  products: Product[];
  orderSearch: string;
  onOrderSearch: (text: string) => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  wishlistCount: number;
}

const topButton = 'relative inline-flex h-11 items-center gap-2 rounded-lg px-2.5 text-sm font-semibold hover:bg-night-raised max-sm:w-9 max-sm:justify-center max-sm:px-0';

export default function Header({ route, products, orderSearch, onOrderSearch, onOpenCart, onOpenAuth, onOpenSettings, wishlistCount }: Props) {
  const { user } = useAuth();
  const { count, subtotal } = useCart();
  const inShop = route.name !== 'owner';
  const search = inShop ? (
    <SearchBox products={products} applied={(route.name === 'shop' && route.search) || ''} />
  ) : (
    <OrderSearch text={orderSearch} onChange={onOrderSearch} />
  );

  // On a phone only the logo and the search stay in view; the row of categories scrolls away.
  return (
    <header className="max-md:contents md:sticky md:top-0 md:z-40">
      <div className="bg-night text-night-ink max-md:sticky max-md:top-0 max-md:z-40">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2.5 md:gap-8">
          <a href={inShop ? links.shop : links.owner} data-plain className="shrink-0 rounded-md" aria-label="TechPulse home">
            <Logo />
          </a>
          <div className="hidden min-w-0 flex-1 md:block">{search}</div>

          <nav aria-label="Your account" className="ml-auto flex items-center gap-0.5">
            {inShop && (
              <>
                <a href={links.wishlist} data-plain className={`${topButton} max-sm:hidden`} aria-label={`Wishlist, ${wishlistCount} saved`} aria-current={route.name === 'wishlist' ? 'page' : undefined}>
                  <Heart size={20} aria-hidden />
                  {wishlistCount > 0 && <span aria-hidden>{wishlistCount}</span>}
                </a>
                <a href={links.orders} data-plain className={topButton} aria-current={route.name === 'orders' ? 'page' : undefined}>
                  <Package size={20} aria-hidden /> <span className="max-lg:sr-only">My orders</span>
                </a>
                <button data-cart onClick={onOpenCart} className={topButton} aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
                  <span key={count} className={count > 0 ? 'bump relative' : 'relative'}>
                    <ShoppingBag size={20} aria-hidden />
                    {count > 0 && (
                      <span className="absolute -top-2 -right-2.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-signal px-1 text-[11px] font-bold text-on-signal" aria-hidden>
                        {count > 99 ? '99+' : count}
                      </span>
                    )}
                  </span>
                  {/* The width is kept, so nothing beside the cart moves when the amount grows. */}
                  <span className="ml-1.5 hidden min-w-[5.4rem] text-left tabular-nums lg:inline">{count > 0 ? taka(subtotal) : 'Cart'}</span>
                </button>
              </>
            )}
            {user ? (
              <AccountMenu />
            ) : (
              <button onClick={onOpenAuth} className={topButton}>
                <UserRound size={20} aria-hidden /> <span className="max-sm:sr-only">Sign in</span>
              </button>
            )}
            <button onClick={onOpenSettings} className={`${topButton} justify-center sm:w-11`} aria-label="Settings" title="Settings">
              <Settings size={20} aria-hidden />
            </button>
          </nav>
        </div>
        <div className="px-4 pb-3 md:hidden">{search}</div>
      </div>

      <nav aria-label={inShop ? 'Categories' : 'Shop owner'} className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-7xl items-center gap-4 overflow-x-auto px-4 [scrollbar-width:none]">
          <ul className="flex gap-6">
            {inShop
              ? CATEGORIES.map((c) => (
                  <Tab key={c.slug} href={links.category(c.slug)} active={route.name === 'shop' && route.category === c.slug}>
                    {c.name}
                  </Tab>
                ))
              : (
                  <>
                    <Tab href={links.owner} active={route.page === 'today'}>Today</Tab>
                    <Tab href={links.ownerOrders} active={route.page === 'orders'}>Orders</Tab>
                    <Tab href={links.ownerProducts} active={route.page === 'products'}>Stock and prices</Tab>
                  </>
                )}
          </ul>
          {user?.role === 'owner' && (
            <a href={inShop ? links.owner : links.shop} data-plain className="ml-auto inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-signal-ink hover:underline">
              {inShop ? 'Run the shop' : 'See the shop'} <ArrowUpRight size={15} aria-hidden />
            </a>
          )}
        </div>
      </nav>
    </header>
  );
}

function Tab({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <li className="shrink-0">
      <a
        href={href}
        data-plain
        aria-current={active ? 'page' : undefined}
        className={`block border-b-[3px] py-2.5 text-sm font-semibold ${active ? 'border-signal' : 'border-transparent hover:border-line'}`}
      >
        {children}
      </a>
    </li>
  );
}

function OrderSearch({ text, onChange }: { text: string; onChange: (text: string) => void }) {
  return (
    <form role="search" onSubmit={(e) => e.preventDefault()} className="relative w-full">
      <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" aria-hidden />
      <input
        type="search"
        aria-label="Find an order"
        value={text}
        placeholder="Find an order by number, name or phone"
        onChange={(e) => {
          onChange(e.target.value);
          if (window.location.hash !== links.ownerOrders) navigate(links.ownerOrders);
        }}
        className="h-11 w-full rounded-lg border border-line bg-surface pr-4 pl-10 text-[0.95rem] text-ink placeholder:text-muted"
      />
    </form>
  );
}

// The person's name and role. A click opens "Sign out".
function AccountMenu() {
  const { user, logOut } = useAuth();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);

  // Close the menu when the person clicks or tabs outside it.
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => !menu.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('focusin', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('focusin', close);
    };
  }, [open]);

  if (!user) return null;
  return (
    <div className="relative" ref={menu} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className={`${topButton} text-left`}>
        <UserRound size={20} aria-hidden className="lg:hidden" />
        <span className="max-lg:sr-only">
          <span className="block max-w-40 truncate leading-tight">{user.name}</span>
          <span className="block text-xs leading-tight font-normal text-night-muted">{user.role === 'owner' ? 'Shop owner' : 'Customer'}</span>
        </span>
      </button>
      {open && (
        <div className="rise-fast absolute right-0 mt-2 w-60 rounded-xl border border-line bg-surface p-1.5 text-ink shadow-xl">
          <p className="truncate px-3 py-2 text-sm text-muted">{user.email}</p>
          <button
            onClick={() => {
              setOpen(false);
              logOut();
              navigate(links.shop);
            }}
            className={`${button.quiet} w-full justify-start`}
          >
            <LogOut size={16} aria-hidden /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
