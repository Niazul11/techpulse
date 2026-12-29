import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import type { Product } from './types';
import { useAuth } from './lib/auth';
import { useCart } from './lib/cart';
import { useToast } from './lib/toast';
import { links, navigate, useRoute } from './lib/router';
import { modelName, onePerModel, versionsOf } from './lib/versions';
import { flyToCart } from './lib/motion';
import { MAX_COMPARE, useCompareList, useRecentlyViewed } from './lib/remember';
import { nearestInPrice } from './lib/specs';
import { firstList, rememberList } from './lib/first-list';
import { loadProducts, loadWishlist, setWishlisted } from './lib/store';
import Header from './components/Header';
import Footer from './components/Footer';
import ProductCard from './components/ProductCard';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import DisplayPanel from './components/DisplayPanel';
import CompareTray from './components/CompareTray';
import RecentlyViewed from './components/RecentlyViewed';
import { button, EmptyState, ErrorText } from './components/ui';
import Shop from './pages/Shop';
import ProductPage from './pages/ProductPage';
import CheckoutPage from './pages/CheckoutPage';
import Orders, { SignInPrompt } from './pages/Orders';
import Compare from './pages/Compare';
import Today from './pages/owner/Today';
import OrderBoard from './pages/owner/OrderBoard';
import Stock from './pages/owner/Stock';

export default function App() {
  const route = useRoute();
  const { user, checking } = useAuth();
  const { add, refresh } = useCart();
  const toast = useToast();

  const [products, setProducts] = useState<Product[]>(firstList);
  const [current, setCurrent] = useState(false); // true once the prices and stock come from the server
  const [loadError, setLoadError] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const [compareIds, setCompareIds] = useCompareList();
  const recentIds = useRecentlyViewed(route.name === 'product' ? route.id : undefined);

  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [displayOpen, setDisplayOpen] = useState(false);

  // Loads the current prices and stock, and brings the saved cart up to date with them.
  const reloadProducts = () =>
    loadProducts().then((list) => {
      setProducts(list);
      setCurrent(true);
      setLoadError('');
      rememberList(list);
      if (refresh(list)) toast('Prices or stock changed, so your cart was updated');
    });

  useEffect(() => {
    reloadProducts().catch(() => setLoadError('Prices and stock could not be checked. Check your connection and refresh the page.'));
  }, []);

  // The wishlist belongs to the signed-in customer.
  useEffect(() => {
    if (!user) {
      setSavedIds([]);
      return;
    }
    loadWishlist()
      .then(setSavedIds)
      .catch(() => setSavedIds([]));
  }, [user]);

  function addToCart(product: Product, quantity = 1) {
    add(product, quantity);
    flyToCart(product.id);
    toast(`${modelName(product)} added to cart`, { label: 'View cart', onClick: () => setCartOpen(true) });
  }

  function toggleCompare(product: Product) {
    if (compareIds.includes(product.id)) return setCompareIds(compareIds.filter((id) => id !== product.id));
    const others = compared.filter((p) => p.category === product.category);
    if (others.length < compared.length) toast('Only products of one kind can be compared, so a new comparison was started');
    if (others.length === MAX_COMPARE) return toast(`You can compare ${MAX_COMPARE} products at a time`);
    setCompareIds([...others.map((p) => p.id), product.id]);
  }

  function toggleSave(product: Product) {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    // Update the heart straight away, and undo it if the server call fails.
    const saved = !savedIds.includes(product.id);
    const before = savedIds;
    setSavedIds(saved ? [...savedIds, product.id] : savedIds.filter((id) => id !== product.id));
    toast(saved ? 'Saved to your wishlist' : 'Removed from your wishlist');
    setWishlisted(product.id, saved).catch(() => {
      setSavedIds(before);
      toast('Could not update your wishlist. Try again.');
    });
  }

  const byId = (ids: string[]) => ids.map((id) => products.find((p) => p.id === id)).filter((p) => p !== undefined);
  const compared = byId(compareIds);
  const recent = byId(recentIds);
  const opened = route.name === 'product' ? products.find((p) => p.id === route.id) : undefined;
  const versions = opened ? versionsOf(opened, products) : [];
  const related = opened ? nearestInPrice(opened, onePerModel(products.filter((p) => p.category === opened.category && modelName(p) !== modelName(opened)))).slice(0, 4) : [];
  const saved = products.filter((p) => savedIds.includes(p.id));

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" data-plain className="sr-only-focusable fixed top-2 left-2 z-[70] rounded-lg bg-signal px-4 py-2 font-semibold text-on-signal">
        Skip to main content
      </a>

      <Header
        route={route}
        products={products}
        orderSearch={orderSearch}
        onOrderSearch={setOrderSearch}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenSettings={() => setDisplayOpen(true)}
        wishlistCount={savedIds.length}
      />

      <main id="main" className="flex-1">
        {loadError && (
          <div className="mx-auto max-w-7xl px-4 pt-6">
            <ErrorText message={loadError} />
          </div>
        )}

        {route.name === 'shop' && (
          <Shop
            products={products}
            search={route.search ?? ''}
            category={route.category}
            budget={route.budget}
            savedIds={savedIds}
            onToggleSave={toggleSave}
            onAdd={addToCart}
            compareIds={compareIds}
            onToggleCompare={toggleCompare}
          />
        )}

        {route.name === 'product' && (
          <ProductPage key={route.id} product={opened} loading={!opened && !current && !loadError} versions={versions} related={related} savedIds={savedIds} onToggleSave={toggleSave} onAdd={addToCart} compareIds={compareIds} onToggleCompare={toggleCompare} />
        )}

        {route.name === 'wishlist' && (
          <div className="mx-auto max-w-7xl px-4 py-8">
            <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold sm:text-4xl">
              Wishlist
            </h1>
            <div className="mt-6">
              {!user ? (
                <SignInPrompt text="Sign in to see your saved products." onSignIn={() => setAuthOpen(true)} />
              ) : saved.length === 0 ? (
                <EmptyState icon={<Heart size={22} />} title="Nothing saved yet">
                  <p>Tap the heart on any product to keep it here for later.</p>
                  <a href={links.shop} className={`${button.primary} mt-4`} data-plain>
                    Browse products
                  </a>
                </EmptyState>
              ) : (
                <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                  {saved.map((p) => (
                    <li key={p.id} className="flex">
                      <ProductCard product={p} saved onToggleSave={() => toggleSave(p)} onAdd={() => addToCart(p)} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {route.name === 'orders' && <Orders onSignIn={() => setAuthOpen(true)} onCancelled={reloadProducts} />}
        {route.name === 'compare' && (
          <Compare products={compared} onRemove={(id) => setCompareIds(compareIds.filter((x) => x !== id))} onAdd={addToCart} />
        )}
        {(route.name === 'shop' || route.name === 'product') && <RecentlyViewed products={recent} />}

        {route.name === 'owner' &&
          (user?.role === 'owner' ? (
            <>
              {route.page === 'today' && <Today />}
              {route.page === 'orders' && <OrderBoard search={orderSearch} onStockChange={reloadProducts} />}
              {route.page === 'products' && <Stock products={current ? products : []} loading={!current} onChange={reloadProducts} />}
            </>
          ) : (
            !checking && (
              <div className="mx-auto max-w-xl px-4 py-12">
                <SignInPrompt text="This page is for the shop owner" onSignIn={() => setAuthOpen(true)} />
              </div>
            )
          ))}
        {route.name === 'checkout' && <CheckoutPage onSignIn={() => setAuthOpen(true)} onStockChange={reloadProducts} />}
      </main>

      {route.name !== 'owner' && <Footer />}
      {(route.name === 'shop' || route.name === 'product') && compared.length > 0 && (
        <CompareTray products={compared} onRemove={(id) => setCompareIds(compareIds.filter((x) => x !== id))} onClear={() => setCompareIds([])} />
      )}

      {cartOpen && (
        <CartDrawer
          onClose={() => setCartOpen(false)}
          onCheckout={() => {
            setCartOpen(false);
            navigate(links.checkout);
          }}
        />
      )}
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} onDone={(customer) => customer?.role === 'owner' && navigate(links.owner)} />}
      {displayOpen && <DisplayPanel onClose={() => setDisplayOpen(false)} />}
    </div>
  );
}
