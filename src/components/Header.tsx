import type { ReactNode } from 'react';
import { Heart, Package, Search, ShoppingCart, User } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useCart } from '../lib/cart';

export type Page = 'shop' | 'wishlist' | 'orders';

interface Props {
  search: string;
  onSearch: (text: string) => void;
  onNavigate: (page: Page) => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  wishlistCount: number;
}

export default function Header({ search, onSearch, onNavigate, onOpenCart, onOpenAuth, wishlistCount }: Props) {
  const { user, logOut } = useAuth();
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
        <button onClick={() => onNavigate('shop')} className="text-xl font-bold tracking-tight text-gray-900">
          Tech<span className="text-blue-700">Pulse</span>
        </button>

        <div className="relative order-last w-full sm:order-none sm:ml-4 sm:max-w-md sm:flex-1">
          <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => {
              onSearch(e.target.value);
              onNavigate('shop');
            }}
            placeholder="Search products or brands"
            className="w-full rounded-lg border border-gray-300 py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>

        <nav className="ml-auto flex items-center gap-1">
          <IconButton label="Wishlist" onClick={() => onNavigate('wishlist')} badge={wishlistCount}>
            <Heart size={20} />
          </IconButton>
          <IconButton label="My orders" onClick={() => onNavigate('orders')}>
            <Package size={20} />
          </IconButton>
          <IconButton label="Cart" onClick={onOpenCart} badge={count}>
            <ShoppingCart size={20} />
          </IconButton>
          {user ? (
            <div className="ml-2 flex items-center gap-2 text-sm">
              <span className="hidden text-gray-700 md:inline">{user.displayName || user.email}</span>
              <button onClick={logOut} className="rounded-lg border border-gray-300 px-3 py-1.5 text-gray-700 hover:bg-gray-50">
                Sign out
              </button>
            </div>
          ) : (
            <button onClick={onOpenAuth} className="ml-2 flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50">
              <User size={16} /> Sign in
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}

function IconButton({ label, onClick, badge, children }: { label: string; onClick: () => void; badge?: number; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className="relative rounded-lg p-2 text-gray-700 hover:bg-gray-100">
      {children}
      {!!badge && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] rounded-full bg-blue-700 px-1 text-center text-[11px] font-medium text-white">
          {badge}
        </span>
      )}
    </button>
  );
}
