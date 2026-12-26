import { useEffect, useRef, useState } from 'react';
import { Accessibility, Banknote, UserRound, Cpu, Headphones, Heart, Keyboard, Laptop, LogOut, Monitor, Package, Search, ShoppingBag, Smartphone, Truck, Watch } from 'lucide-react';
import type { Category } from '../types';
import { CATEGORIES } from '../data/categories';
import { useAuth } from '../lib/auth';
import { useCart } from '../lib/cart';
import { links, Route } from '../lib/router';
import { button } from './ui';

export const CATEGORY_ICONS: Record<Category, typeof Laptop> = {
  smartphones: Smartphone,
  laptops: Laptop,
  'pc-components': Cpu,
  monitors: Monitor,
  audio: Headphones,
  wearables: Watch,
  accessories: Keyboard,
};

export function Logo() {
  return (
    <a href={links.shop} data-plain className="flex shrink-0 items-center gap-2 rounded-md" aria-label="TechPulse home">
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden>
        <rect width="30" height="30" rx="8" className="fill-signal" />
        <polyline points="5,16 10,16 12.5,9 16,22 18.5,13 20.5,16 25,16" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="stroke-on-signal" />
      </svg>
      <span className="font-display text-xl font-bold tracking-tight">TechPulse</span>
    </a>
  );
}

interface Props {
  route: Route;
  search: string;
  onSearch: (text: string) => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onOpenDisplay: () => void;
  wishlistCount: number;
}

export default function Header({ route, search, onSearch, onOpenCart, onOpenAuth, onOpenDisplay, wishlistCount }: Props) {
  const { user, logOut } = useAuth();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the account menu when the person clicks or tabs outside it.
  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: Event) => !menuRef.current?.contains(e.target as Node) && setMenuOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('focusin', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('focusin', close);
    };
  }, [menuOpen]);
  const activeCategory = route.name === 'shop' ? route.category : undefined;

  const searchBox = (
    <form role="search" onSubmit={(e) => e.preventDefault()} className="relative w-full">
      <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" aria-hidden />
      <input
        type="search"
        aria-label="Search products"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Search phones, laptops, brands..."
        className="h-11 w-full rounded-full border border-line bg-canvas pr-4 pl-10 text-[0.95rem] placeholder:text-muted focus:border-signal focus:bg-surface"
      />
    </form>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <div className="bg-night text-night-ink">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-6 px-4 py-1.5 text-xs sm:justify-between">
          <p className="flex items-center gap-1.5">
            <Banknote size={14} aria-hidden /> Cash on delivery across Bangladesh
          </p>
          <p className="hidden items-center gap-1.5 sm:flex">
            <Truck size={14} aria-hidden /> Delivery ৳80 inside Dhaka, ৳150 outside
          </p>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 md:gap-6">
        <Logo />
        <div className="hidden flex-1 md:block">{searchBox}</div>

        <nav aria-label="Your account" className="ml-auto flex items-center gap-0.5">
          <button onClick={onOpenDisplay} className={button.icon} aria-label="Display and accessibility settings">
            <Accessibility size={20} />
          </button>
          <a href={links.wishlist} data-plain className={button.icon} aria-label={`Wishlist, ${wishlistCount} saved`} aria-current={route.name === 'wishlist' ? 'page' : undefined}>
            <Heart size={20} />
            {wishlistCount > 0 && <Badge n={wishlistCount} />}
          </a>
          <a href={links.orders} data-plain className={`${button.icon} hidden sm:inline-flex`} aria-label="My orders" aria-current={route.name === 'orders' ? 'page' : undefined}>
            <Package size={20} />
          </a>
          <button onClick={onOpenCart} className={button.icon} aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
            <ShoppingBag size={20} />
            {count > 0 && (
              <span key={count} className="bump absolute inset-0">
                <Badge n={count} />
              </span>
            )}
          </button>

          {user ? (
            <div className="relative ml-1" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                aria-expanded={menuOpen}
                className="flex h-10 items-center gap-2 rounded-full border border-line pr-3 pl-1 text-sm font-semibold hover:border-signal"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-signal-soft text-signal" aria-hidden>
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-28 truncate lg:inline">{user.name}</span>
                <span className="sr-only lg:hidden">Account menu</span>
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-line bg-surface p-1.5 shadow-xl" onKeyDown={(e) => e.key === 'Escape' && setMenuOpen(false)}>
                  <p className="truncate px-3 pt-2 pb-1 text-sm font-semibold">{user.name}</p>
                  <p className="truncate px-3 pb-2 text-xs text-muted">{user.email}</p>
                  <a href={links.orders} data-plain onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-sunken">
                    <Package size={16} aria-hidden /> My orders
                  </a>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      logOut();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-sunken"
                  >
                    <LogOut size={16} aria-hidden /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <span className="ml-1 hidden sm:block">
                <button onClick={onOpenAuth} className={`${button.primary} py-2 whitespace-nowrap`}>
                  Sign in
                </button>
              </span>
              <button onClick={onOpenAuth} className={`${button.icon} sm:hidden`} aria-label="Sign in">
                <UserRound size={20} />
              </button>
            </>
          )}
        </nav>
      </div>

      <div className="px-4 pb-3 md:hidden">{searchBox}</div>

      <nav aria-label="Categories" className="border-t border-line">
        <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 py-1.5">
          {CATEGORIES.map((c) => {
            const Icon = CATEGORY_ICONS[c.slug];
            const active = activeCategory === c.slug;
            return (
              <li key={c.slug} className="shrink-0">
                <a
                  href={links.category(c.slug)}
                  data-plain
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${active ? 'bg-signal-soft text-signal' : 'text-muted hover:bg-sunken hover:text-ink'}`}
                >
                  <Icon size={17} aria-hidden />
                  {c.name}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-spark px-1 text-[11px] font-bold text-on-spark" aria-hidden>
      {n > 99 ? '99+' : n}
    </span>
  );
}
