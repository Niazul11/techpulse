import { useEffect, useState } from 'react';
import type { Product } from './types';
import { useAuth } from './lib/auth';
import { loadProducts, setWishlisted, watchWishlist } from './lib/store';
import Header, { Page } from './components/Header';
import ProductCard from './components/ProductCard';
import ProductDetails from './components/ProductDetails';
import CartDrawer from './components/CartDrawer';
import Checkout from './components/Checkout';
import AuthModal from './components/AuthModal';
import Modal from './components/Modal';
import Shop from './pages/Shop';
import Orders, { SignInPrompt } from './pages/Orders';

export default function App() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState<Page>('shop');
  const [search, setSearch] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const [openProduct, setOpenProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');

  useEffect(() => {
    loadProducts().then((list) => {
      setProducts(list);
      setLoading(false);
    });
  }, []);

  // The wishlist belongs to the signed-in user.
  useEffect(() => {
    if (!user) {
      setSavedIds([]);
      return;
    }
    return watchWishlist(user.uid, setSavedIds);
  }, [user]);

  function toggleSave(product: Product) {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    setWishlisted(user.uid, product.id, !savedIds.includes(product.id));
  }

  function startCheckout() {
    setCartOpen(false);
    if (user) setCheckoutOpen(true);
    else setAuthOpen(true);
  }

  const saved = products.filter((p) => savedIds.includes(p.id));

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Header
        search={search}
        onSearch={setSearch}
        onNavigate={setPage}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        wishlistCount={savedIds.length}
      />

      <main className="flex-1">
        {page === 'shop' && (
          <Shop products={products} loading={loading} search={search} savedIds={savedIds} onToggleSave={toggleSave} onOpen={setOpenProduct} />
        )}

        {page === 'wishlist' && (
          <div className="mx-auto max-w-7xl px-4 py-8">
            <h1 className="mb-6 text-2xl font-semibold text-gray-900">Wishlist</h1>
            {!user ? (
              <SignInPrompt text="Sign in to save products to your wishlist." onSignIn={() => setAuthOpen(true)} />
            ) : saved.length === 0 ? (
              <p className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">Tap the heart on a product to save it here.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {saved.map((p) => (
                  <ProductCard key={p.id} product={p} saved onToggleSave={() => toggleSave(p)} onOpen={() => setOpenProduct(p)} />
                ))}
              </div>
            )}
          </div>
        )}

        {page === 'orders' && <Orders onSignIn={() => setAuthOpen(true)} />}
      </main>

      <footer className="border-t border-gray-200 bg-white py-6 text-center text-sm text-gray-500">
        TechPulse · Electronics shop demo · Cash on delivery across Bangladesh
      </footer>

      {openProduct && (
        <ProductDetails
          product={openProduct}
          saved={savedIds.includes(openProduct.id)}
          onToggleSave={() => toggleSave(openProduct)}
          onClose={() => setOpenProduct(null)}
        />
      )}
      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} onCheckout={startCheckout} />}
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
      {checkoutOpen && (
        <Checkout
          onClose={() => setCheckoutOpen(false)}
          onPlaced={(id) => {
            setCheckoutOpen(false);
            setPlacedOrderId(id);
          }}
        />
      )}
      {placedOrderId && (
        <Modal title="Order placed" onClose={() => setPlacedOrderId('')}>
          <p className="text-sm text-gray-700">
            Thank you! Your order <span className="font-medium">#{placedOrderId.slice(0, 8).toUpperCase()}</span> has been placed. You will pay
            when it is delivered.
          </p>
          <button
            onClick={() => {
              setPlacedOrderId('');
              setPage('orders');
            }}
            className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
          >
            View my orders
          </button>
        </Modal>
      )}
    </div>
  );
}
