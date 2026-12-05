import { Github } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { links } from '../lib/router';

export default function Footer() {
  return (
    <footer className="mt-16 bg-night text-night-ink">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-xl font-bold">TechPulse</p>
          <p className="mt-3 max-w-xs text-sm text-night-muted">Phones, laptops, PC parts and accessories, delivered anywhere in Bangladesh. Pay when it arrives.</p>
        </div>

        <nav aria-labelledby="footer-shop">
          <h2 id="footer-shop" className="font-sans text-sm font-semibold">
            Shop
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-night-muted">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <a href={links.category(c.slug)} className="hover:text-night-ink">
                  {c.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-sans text-sm font-semibold">Delivery and payment</h2>
          <ul className="mt-3 space-y-2 text-sm text-night-muted">
            <li>Inside Dhaka: ৳80, 1 to 2 days</li>
            <li>Outside Dhaka: ৳150, 3 to 5 days</li>
            <li>Cash on delivery only</li>
            <li>Brand warranty on every product</li>
          </ul>
        </div>

        <nav aria-labelledby="footer-account">
          <h2 id="footer-account" className="font-sans text-sm font-semibold">
            Your account
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-night-muted">
            <li>
              <a href={links.orders} className="hover:text-night-ink">
                My orders
              </a>
            </li>
            <li>
              <a href={links.wishlist} className="hover:text-night-ink">
                Wishlist
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-night-raised">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-night-muted">
          <p>A portfolio project by Md. Niazul Islam Naim. Prices are in Bangladeshi Taka.</p>
          <a href="https://github.com/Niazul11/techpulse" className="inline-flex items-center gap-2 hover:text-night-ink" target="_blank" rel="noreferrer">
            <Github size={16} aria-hidden /> Source code
          </a>
        </div>
      </div>
    </footer>
  );
}
