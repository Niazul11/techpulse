# TechPulse

An online electronics shop for Bangladesh: browse products, add them to a cart and place a cash-on-delivery order.

**Live demo:** https://techpulse-sooty.vercel.app
Create an account with any email to try the wishlist, checkout and order history.

## Features

- **Browse:** category tabs, search by name or brand, filters for brand, price range and stock, and sorting by price or name
- **Product page:** photos, price with discount, stock, warranty and a specifications table
- **Cart:** add, change quantity, remove; the cart is saved in the browser so it survives a refresh
- **Accounts:** sign up and sign in with email and password (Firebase Authentication)
- **Wishlist:** save products to your account
- **Checkout:** delivery address, delivery charge (৳80 inside Dhaka, ৳150 outside), cash on delivery
- **My orders:** list of your orders with their status, updated live

## Tech stack

- **Frontend:** React, TypeScript, Tailwind CSS, Vite
- **Backend:** Firebase Authentication and Cloud Firestore (no custom server)
- **Hosting:** Vercel

## How the data is stored

| Firestore path | What it holds | Who can access it |
|---|---|---|
| `products` | Product catalogue | Anyone can read; only admins can change |
| `users/{uid}` | Customer profile | Only that user |
| `users/{uid}/wishlist` | Saved product IDs | Only that user |
| `orders` | Orders with items, address and total | The customer who placed it; admins |

These rules are enforced by Firestore, not by the app; see [firestore.rules](firestore.rules).
If the `products` collection is empty, the shop shows the sample products in `src/data/products.ts`.

## How it is organised

```
src/
  App.tsx               Page switching, wishlist and modals
  lib/
    firebase.ts         Firebase setup from environment variables
    store.ts            All Firestore reads and writes
    auth.tsx            Sign in, sign up, sign out
    cart.tsx            Cart state saved in localStorage
  pages/                Shop and My orders
  components/           Header, product card, product page, cart, checkout, sign-in
  data/                 Categories and sample products
```

## Run it locally

```bash
npm install
cp .env.example .env    # add your Firebase web app settings
npm run dev             # http://localhost:3000
```

Without Firebase settings the shop still runs with the sample products, but sign-in, wishlist and orders are turned off.
