<div align="center">

# TechPulse

**An online electronics shop for Bangladesh**

Customers find what fits their budget, compare products and follow a cash-on-delivery order until it reaches the door. The shop owner calls, packs and sends those orders and keeps the stock right. React front end, Express REST API, PostgreSQL.

[![Live site](https://img.shields.io/badge/Live_site-Visit_shop-F26B21?style=for-the-badge&logo=cloudflare&logoColor=white&labelColor=555555)](https://techpulse.niajulnaim.workers.dev)
[![Portfolio](https://img.shields.io/badge/Portfolio-Md._Niazul_Islam_Naim-16181B?style=for-the-badge&labelColor=555555)](https://niazulnaim.pages.dev)
[![CI](https://img.shields.io/github/actions/workflow/status/Niazul11/techpulse/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/Niazul11/techpulse/actions/workflows/ci.yml)

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-hosting-000000?style=for-the-badge&logo=vercel&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)

</div>

---

<p align="center">
  <img src="docs/home.png" alt="First page of TechPulse: a budget slider beside the three best phones for that budget" width="100%">
</p>

| Orders on the owner's side | The owner's day |
|---|---|
| ![Order board with the columns To call, To pack, To send, On the way and Finished](docs/orders.png) | ![Orders waiting, sales of 14 days and products running out](docs/today.png) |

<p align="center">
  <img src="docs/shop.png" alt="Laptops as a list with their main specifications" width="68%">
  <img src="docs/phone.png" alt="The first page on a phone" width="22%">
</p>

## Try it

Open the [live site](https://techpulse.niajulnaim.workers.dev), press **Sign in** and choose **As a customer** or **As the shop owner**. No account is needed. The demo orders, stock and prices start fresh every day.

## About

TechPulse is a full-stack practice project that works like a small real shop. Product prices and stock live in a PostgreSQL database. When a customer places an order, the server takes the prices from the database (not from the browser) and reduces the stock inside one transaction, so two people cannot buy the last item at the same time.

Most online orders in Bangladesh are paid in cash at the door, and some are never meant to be paid. Shops therefore phone the customer before they pack anything. The order steps in TechPulse follow that way of working.

## Features

**For customers**

| | |
|---|---|
| **Budget slider** | Choose a kind of product and an amount, and see the best that fits, what is left over, and a link to everything within that budget. |
| **Search** | Products appear while typing, with picture and price. It looks at names, brands and categories. |
| **Browse** | Grid or list view, filters for budget, brand and stock with removable chips, and sorting by price, discount or name. |
| **Compare** | Up to three products of one kind side by side, with a switch to show only what is different. |
| **Product page** | Price and saving, stock, colours and sizes, expected delivery day, specifications, and similar products at about the same price. |
| **Recently viewed** | The last products a visitor opened, kept in the browser. |
| **Pictures** | Every product has its own drawing in the right shape and colour. A script writes them as small SVG files, about 3 KB each. |
| **Cart** | Slide-in cart with quantity controls. It is saved in the browser, so it survives a refresh and works without an account. Prices and stock are brought up to date when the shop opens. |
| **Accounts** | Sign up and sign in with email and password. Passwords are hashed with bcrypt; the session is a JSON Web Token. Ten wrong passwords pause sign-in for 15 minutes. |
| **Wishlist** | Saved to the customer's account in the database. |
| **Checkout** | Delivery address, delivery area (৳80 inside Dhaka, ৳150 outside) and cash on delivery. The server checks the phone number, prices and stock again. |
| **Follow an order** | Every step with the time it happened: received, confirmed by phone, packed, on the way, delivered. An order that is not packed yet can be cancelled, which puts its items back in stock. |
| **Motion** | The picture of a product grows into its page and flies to the cart. Plain CSS and the browser's own view transitions, no animation library. |
| **Display settings** | Light, dark or device theme, three text sizes, high contrast and reduce motion. Saved on the device. |
| **Keyboard friendly** | Skip link, visible focus, dialogs that keep focus inside and close with Esc, and a link for every page so the back button works. |

**For the shop owner**

| | |
|---|---|
| **Today** | How many orders to call, pack and send, sales of the last 14 days, the share of orders refused at the door, what sells best and what is running out. |
| **Order board** | Orders in columns by step. One button moves an order on, and "no answer" counts the calls. The server allows only sensible steps, so an order cannot be sent before it is confirmed. |
| **Stock and prices** | Stock changes only with a reason (new stock, damaged, counted again), and every change stays in a history, so the number on the shelf can be explained. |
| **Parcel memo** | A printable A5 page with the address and the cash to collect. |

## Tech stack

| Layer | Used |
|---|---|
| Front end | React 19, TypeScript, Tailwind CSS 4, Vite |
| Back end | Node.js, Express 5 REST API |
| Database | PostgreSQL (Neon), `pg` driver with plain parameterised SQL |
| Auth | bcryptjs, jsonwebtoken |
| Hosting | Vercel runs the API as a serverless function. A Cloudflare Worker serves the pages and passes `/api` to it |

## How an order is placed

1. The browser sends only product IDs, quantities and the delivery address to `POST /api/orders`.
2. The server checks the login token, the address and the phone number.
3. Inside a transaction, for each item it runs
   `UPDATE products SET stock = stock - qty WHERE id = ? AND stock >= qty RETURNING price`.
   If no row comes back, there is not enough stock: the transaction is rolled back and the customer is told to update the cart.
4. It adds up the prices from the database plus the delivery fee, inserts the `orders` and `order_items` rows, and commits.

Because prices come from the database, they cannot be changed in the browser.

## Database

| Table | What it holds |
|---|---|
| `customers` | Name, email, bcrypt password hash and role (customer or owner) |
| `products` | Catalogue: price, stock, images (array) and specs (JSONB) |
| `wishlist_items` | Which customer saved which product |
| `orders` | Delivery details, subtotal, delivery fee, total and status |
| `order_items` | Products in each order, with the name and price at the time of the order |
| `order_events` | Each step of an order: what happened, when, and who did it |
| `product_changes` | Each change of stock or price, with the reason and the new number |

Tables are created on the first API request (`server/setup.ts`), and the products in `server/products.ts` that are missing are added. Products already in the shop keep their price and stock.

## API

| Method | Path | Sign-in |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | no |
| GET | `/api/auth/me` | yes |
| GET | `/api/products`, `/api/products/:id` | no |
| GET | `/api/wishlist` | yes |
| PUT / DELETE | `/api/wishlist/:productId` | yes |
| GET / POST | `/api/orders` | yes (own orders only) |
| POST | `/api/orders/:id/cancel` | yes (own orders only) |
| GET | `/api/owner/summary`, `/api/owner/orders`, `/api/owner/products/:id/changes` | owner only |
| POST | `/api/owner/orders/:id/status`, `/api/owner/orders/:id/no-answer` | owner only |
| POST / PUT | `/api/owner/products/:id/stock`, `/api/owner/products/:id/price` | owner only |

## Project structure

```
.
├── api/index.ts            # Vercel entry point, runs the Express app
├── worker/                 # for the copy on Cloudflare: passes /api on to Vercel
├── server/
│   ├── app.ts              # routes and error handler
│   ├── auth.ts             # register, login, JWT check
│   ├── db.ts               # PostgreSQL connection
│   ├── setup.ts            # creates tables, adds starting products
│   ├── products.ts         # starting catalogue
│   ├── order-steps.ts      # which step can follow which
│   ├── stock.ts            # changes stock and writes down why
│   ├── demo.ts             # demo accounts and two weeks of sample orders
│   └── routes/             # products, wishlist, orders, owner
├── scripts/
│   └── draw-products.ts    # draws the product pictures (npm run draw)
├── public/products/        # one SVG picture per product
└── src/
    ├── App.tsx             # pages, cart, sign-in and settings panels
    ├── lib/                # API client, auth, cart, router, search, budget
    ├── pages/              # Shop, Product, Compare, Checkout, My orders
    │   └── owner/          # Today, order board, stock and prices
    └── components/         # header, product card, filters, cart, shared UI
```

## Run locally

You need Node.js 20+ and a PostgreSQL database (local, or a free Neon database).

```bash
npm install
cp .env.example .env        # set DATABASE_URL and JWT_SECRET
npm run dev                 # http://localhost:3000, website and API together
```

## Tests

The tests need a local PostgreSQL database whose name contains `test`. They wipe it first, so they refuse any other database.

```bash
TEST_DATABASE_URL=postgres://postgres:password@localhost:5432/techpulse_test npm test
```

They start the real API and check login, stock, totals taken from database prices, rollback when an item is out of stock, cancelling an order, two customers buying the last item at the same moment, the order steps, who may use the owner's side, and the stock history. Search, the budget slider and the order of the first page have tests of their own. GitHub Actions runs them on every push.

## Deploy on Vercel

1. Import the repository on [vercel.com](https://vercel.com).
2. Add a database from **Storage → Neon** with the prefix `DATABASE`, so `DATABASE_URL` is set.
3. Add `JWT_SECRET` (any long random text) under **Settings → Environment Variables**.
4. Deploy. The first request creates the tables and products.

## Known limits

- Payment is cash on delivery only. There is no online payment.
- The shop loads all products at once and searches them in the browser. That is quick for a catalogue this size; thousands of products would need search and pages on the server.
- There is one owner role, without separate rights for staff.

## Author

**Md. Niazul Islam Naim**, Computer Science and Engineering, Daffodil International University
[Portfolio](https://niazulnaim.pages.dev) · [GitHub](https://github.com/Niazul11) · [LinkedIn](https://www.linkedin.com/in/niazulnaim)

## License

[MIT](LICENSE). The product pictures are drawings made for this shop (`scripts/draw-products.ts`), and product names belong to their brands. Prices are sample data.
