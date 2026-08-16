<div align="center">

# ⚡ TECHPULSE

### Premium Electronics E-Commerce Platform

A modern, Firebase-powered electronics storefront for exploring products, comparing specifications, managing phone variants, and completing a seamless shopping flow.

<br />

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Visit_Site-2563EB?style=for-the-badge)](https://techpulse-sooty.vercel.app)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel)](https://vercel.com/)

<br />

[Live Demo](https://techpulse-sooty.vercel.app) · [Features](#-key-features) · [Tech Stack](#-tech-stack) · [Getting Started](#-getting-started)

</div>

---

<!--
📸 SCREENSHOT SETUP

1. Create: assets/screenshots/
2. Upload your real TECHPULSE homepage screenshot as:
   assets/screenshots/home.png
3. Remove the comment markers around the block below.

<p align="center">
  <img src="./assets/screenshots/home.png" alt="TECHPULSE product catalog preview" width="100%" />
</p>
-->

## 📌 Overview

TECHPULSE is a premium electronics e-commerce application designed around the product flows people actually need when buying technology online.

The platform brings together product discovery, technical specifications, phone RAM/storage and regional variants, category-aware comparison, cart management, checkout, authentication, wishlist persistence, and order tracking in one responsive experience.

The project is built as a portfolio-grade full-stack frontend application using React, TypeScript, Firebase Authentication, and Cloud Firestore.

---

## 🎯 Core Product Experience

TECHPULSE focuses on clarity at the point of purchase:

- 🔎 Find products through search, category browsing, filters, and sorting
- 📱 Understand RAM, storage, warranty, stock, and regional phone variants
- ⚖️ Compare similar products using category-specific technical specifications
- 🛒 Manage cart items and complete a checkout flow
- ❤️ Save products to a personal wishlist
- 🔐 Create an account and keep shopping data connected through Firebase
- 📦 Review order history and delivery information

---

## ✨ Key Features

### 🛍️ Product Discovery

- Real-time product search
- Category navigation
- Brand, price, stock, and specification filtering
- Price, rating, popularity, and newest sorting
- Featured and popular product sections
- Responsive product grid for desktop and mobile

### 📱 Smart Phone Variant Handling

TECHPULSE models phone variants realistically.

Each RAM/storage and regional combination can remain a separate catalog record because it may have a different:

- Price
- Stock availability
- Warranty
- Import region
- Product information

The UI groups compatible products by `variantGroupId`, allowing the user to select a valid version without leaving the product experience.

```text
Phone Model
   ├── Global · 8GB / 256GB
   ├── Global · 12GB / 512GB
   └── Indian · 8GB / 256GB
```

### ⚖️ Category-Aware Comparison

Compare up to **three products** from the same category.

| Product Category | Comparison Fields |
|---|---|
| 📱 Smartphones | Version, RAM, Storage, Display, Chipset, Camera, Battery |
| 💻 Laptops | CPU, GPU, RAM, Storage, Display, Weight |
| 🖥️ Monitors | Size, Panel, Resolution, Refresh Rate, Ports |
| 🎮 GPUs | VRAM, Architecture, Memory Type, Clock Speed, Power Draw |
| 🎧 Audio | Connectivity, ANC, Battery, Water Resistance |

Different-category comparisons are blocked to keep comparison meaningful.

### 🛒 Cart, Wishlist & Checkout

- Quantity-aware shopping cart
- Delivery-zone selection
- Checkout form with shipping information
- Cash on Delivery and payment-method selection UI
- Order confirmation experience
- Personal wishlist persistence
- Signed-in customer order history

### 🔐 Firebase Integration

- Email/password authentication
- Guest browsing flow
- Cloud Firestore product catalog
- User profiles
- Wishlist documents per user
- Orders and reviews
- Firestore security rules for user-owned data and admin-protected catalog changes

### 📱 Responsive UX

- Mobile-first responsive design
- Touch-friendly navigation
- Mobile bottom navigation
- Desktop filter sidebar
- Responsive product cards
- Modal-based product details, cart, comparison, and checkout flows

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| ⚛️ Frontend | React 19 |
| 🔷 Language | TypeScript |
| ⚡ Build Tool | Vite 6 |
| 🎨 Styling | Tailwind CSS |
| ✨ UI Motion | Motion |
| 🧩 Icons | Lucide React |
| 🔐 Authentication | Firebase Authentication |
| ☁️ Database | Cloud Firestore |
| 🚀 Deployment | Vercel |

---

## 🏗️ Architecture

```text
src/
├── components/          # Reusable UI, product, cart, checkout and modal components
├── context/             # Auth, cart, wishlist and comparison state
├── data/                # Initial product, category and review data
├── lib/                 # Firebase initialization
├── services/            # Firestore product, order, review and wishlist operations
├── types/               # Shared TypeScript domain models
├── utils/               # Currency and formatting utilities
├── App.tsx              # Main application controller
└── main.tsx             # React application entry point

scripts/
├── seedFirestore.ts     # Intentional one-time catalog seed
└── verifyData.ts        # Firestore data verification

firestore.rules          # Firestore access rules
firebase.json            # Firebase configuration
```

---

## ☁️ Firestore Data Model

```text
products
categories
users
orders
reviews
users/{uid}/wishlist/{productId}
```

| Collection | Purpose |
|---|---|
| `products` | Product details, pricing, stock, images, variants, and specifications |
| `categories` | Category names, slugs, descriptions, and navigation data |
| `users` | Customer profile and account information |
| `orders` | Customer checkout and order records |
| `reviews` | Product reviews and ratings |
| `users/{uid}/wishlist` | Private saved products for each user |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or newer
- npm
- Firebase project with Authentication and Cloud Firestore enabled

### Installation

```bash
git clone <your-repository-url>
cd techpulse
npm install
```

### Environment Setup

Create a `.env` file in the project root:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_DATABASE_ID=(default)
```

> Never commit real environment values or Firebase configuration files to GitHub.

### Run Locally

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 🧪 Available Commands

| Command | Description |
|---|---|
| `npm run dev` | Start the local development server |
| `npm run lint` | Run TypeScript validation |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build locally |
| `npm run seed` | Run the intentional Firestore catalog seed |
| `npm run verify` | Verify Firestore catalog data |

---

## 🌐 Deployment

TECHPULSE is deployed with Vercel.

🔗 **Production URL:** [https://techpulse-sooty.vercel.app](https://techpulse-sooty.vercel.app)

For deployment:

1. Import the GitHub repository into Vercel
2. Add Firebase environment variables under **Project Settings → Environment Variables**
3. Deploy from the `main` branch
4. Vercel automatically creates a new production deployment after future pushes to `main`

---

## ✅ Quality Checklist

- [x] Responsive desktop and mobile interface
- [x] Product search, filtering, and sorting
- [x] Product detail experience
- [x] RAM/storage and regional variant selection
- [x] Category-aware product comparison
- [x] Cart and checkout flow
- [x] Firebase authentication
- [x] Firestore-backed data structure
- [x] Vercel deployment
- [x] TypeScript and production-build validation

---

## 🎓 Portfolio Value

TECHPULSE demonstrates practical e-commerce engineering concepts:

- Product domain modeling
- Stateful variant selection
- Firebase Authentication
- Firestore collections and access rules
- User-specific wishlist data
- Cart and checkout logic
- Category-aware comparison
- Responsive UI architecture
- Environment-based deployment configuration
- Production deployment with Vercel

---

## 👤 Author

Built by [Md. Niazul Islam Naim](https://github.com/Niazul11)

<br />

<div align="center">

### ⭐ If you found this project useful, consider giving the repository a star.

Built with React, TypeScript, Firebase, and Vercel.

</div>
