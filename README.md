# TechPulse

An online electronics shop for Bangladesh: browse products, add them to a cart and place a cash-on-delivery order.

**Live demo:** https://techpulse-sooty.vercel.app
Create an account with any email to try the wishlist, checkout and order history.

## Features

- **Browse:** category tabs, search by name or brand, filters for brand, price range and stock, and sorting by price or name
- **Product page:** photos, price with discount, stock, warranty and a specifications table
- **Cart:** add, change quantity, remove; the cart is saved in the browser so it survives a refresh
- **Accounts:** sign up and sign in with email and password (passwords hashed with bcrypt, login with JWT)
- **Wishlist:** save products to your account
- **Checkout:** delivery address, delivery charge (৳80 inside Dhaka, ৳150 outside), cash on delivery
- **My orders:** your orders with items, delivery charge, total and status
- **Display and accessibility settings:** light, dark or device theme, three text sizes, high contrast and reduced motion, saved on the device
- **Keyboard and screen reader friendly:** skip link, visible focus, dialogs that keep focus inside and close with Esc, every page with its own link

## Tech stack

- **Frontend:** React, TypeScript, Tailwind CSS, Vite
- **Backend:** Node.js, Express.js REST API
- **Database:** PostgreSQL (with the `pg` driver and plain SQL)
- **Hosting:** Vercel (the API runs as a serverless function)

## Database

| Table | What it holds |
|---|---|
| `customers` | Name, email and bcrypt password hash |
| `products` | Product catalogue (images as an array, specs as JSONB) |
| `wishlist_items` | Which customer saved which product |
| `orders` | Delivery details, subtotal, delivery fee, total and status |
| `order_items` | Products in each order with the price paid |

The tables are created automatically on the first API request, and the starting products in `server/products.ts` are added if the shop is empty.

## API

| Method | Path | Sign-in needed |
|---|---|---|
| POST | /api/auth/register | no |
| POST | /api/auth/login | no |
| GET | /api/auth/me | yes |
| GET | /api/products, /api/products/:id | no |
| GET | /api/wishlist | yes |
| PUT / DELETE | /api/wishlist/:productId | yes |
| GET | /api/orders | yes (own orders only) |
| POST | /api/orders | yes |

When an order is placed, the server:
- takes the prices from the database, not from the browser
- checks and reduces stock inside one transaction, so two people cannot buy the last item at the same time

## How it is organised

```
server/
  app.ts            Express app: routes and error handler
  auth.ts           Register, login, JWT check
  db.ts             PostgreSQL connection
  setup.ts          Creates tables and adds starting products
  routes/           products, wishlist, orders
api/index.ts        Vercel entry point (runs the same Express app)
src/
  App.tsx           Pages, wishlist, cart and sign-in panels
  lib/api.ts        fetch wrapper that adds the login token
  lib/store.ts      All API calls
  lib/auth.tsx      Signed-in customer
  lib/cart.tsx      Cart saved in localStorage
  lib/router.ts     Hash links for each page (#/product/..., #/checkout)
  lib/display.tsx   Theme, text size, contrast and motion settings
  pages/            Shop, Product, Checkout, My orders
  components/       Header, product card, cart, filters, sign-in, shared UI
```

## Run it locally

```bash
npm install
cp .env.example .env    # set DATABASE_URL and JWT_SECRET
npm run dev             # http://localhost:3000 (API and website together)
```
