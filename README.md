# TECHPULSE

A modern, responsive electronics e-commerce application focused on accurate product information, multi-variant hardware configurations, and buyer-friendly shopping flows.

## Overview

This project is a full-featured consumer electronics storefront designed to provide a transparent, reliable online shopping experience for tech hardware. It demonstrates end-to-end e-commerce workflows with a strong focus on technical specification accuracy, multi-tier product variant management (RAM, storage, and regional distribution editions), category-aware specification comparison, and regional checkout logistics with Bangladeshi Taka (BDT) pricing and delivery zone calculations.

The codebase is built with modern React and TypeScript, architected for client-side resilience with optional Firebase integration for persistent user accounts, orders, reviews, and cloud catalog management.

## Features

### Product Catalog, Search, and Filtering
- Search products in real time across titles, brands, model numbers, and technical specifications.
- Filter catalog items dynamically by category, brand, price range, in-stock availability, and regional edition.
- Sort catalog by popularity, rating, new arrivals, and price (low-to-high / high-to-low).
- Quick category navigation with category chips for instant filtering.

### Product Details and Image Gallery
- Dedicated product view modal with high-resolution image gallery and thumbnail navigation.
- Comprehensive technical specification sheets customized per hardware category (smartphones, laptops, GPUs, monitors, audio, wearables, and accessories).
- Real-time stock status, model numbers, warranty terms, and original/discounted price calculations.

### Phone RAM/Storage and Regional Variant Selection
- Transparent multi-dimensional variant switcher for smartphones.
- Immediate UI updates for price, stock availability, specifications, and warranty when switching RAM/ROM configurations or regional editions (Global, Indian, Chinese).
- Prevents customer confusion regarding regional warranty differences and network band variations.

### Cart, Wishlist, Checkout, and Order Flow
- Slide-over cart drawer with quantity adjustments, line-item subtotals, free shipping threshold progress, and delivery zone selection.
- Local and synchronized wishlist management with instant toggle controls.
- Checkout flow supporting regional delivery tiers (Inside Dhaka and Outside Dhaka rates) with full address collection.
- Payment method selection for Cash on Delivery (COD) and mobile financial services (bKash, Nagad, Rocket) with payment instructions.
- Instant order confirmation modal with unique order reference codes and itemized breakdown.

### Category-Aware Product Comparison
- Side-by-side comparison tray supporting up to three products simultaneously.
- Specification alignment matrix comparing hardware attributes across relevant categories (display, CPU, GPU, memory, battery, camera, refresh rate, and warranty).
- Category conflict detection alerting users when attempting to compare products from incompatible categories.

### Authentication and User Profiles
- Firebase Authentication integration supporting email/password sign-in, account registration, and guest exploration.
- User profile management with stored delivery address defaults and order history tracking.
- Client-side fallback state ensuring full catalog browsing, cart operations, and comparisons function seamlessly when offline or unauthenticated.

### Responsive Interface
- Mobile-first responsive layout with sticky header navigation, touch-friendly filter sheets, and a dedicated mobile bottom navigation bar.
- Desktop layout with expanded filter sidebars, multi-column product grids, and modal overlays.

### Store Administration
- Admin dashboard interface for store managers to add new products, update stock quantities, edit pricing, and adjust order fulfillment statuses.
- Catalog synchronization utility to seed structured product and category definitions to Cloud Firestore.

## Product Variant Model

Electronics—particularly smartphones and PC components—often feature distinct physical hardware configurations and sourcing regions under the same marketing title. 

In this application:
1. **Independent Product Records**: Each combination of RAM, storage capacity, and regional import variant (e.g., Global, Indian, Chinese) is maintained as an individual product record. This ensures distinct pricing, inventory quantities, warranty durations, and model numbers are tracked accurately without database ambiguity.
2. **Unified UI Selection**: Products belonging to the same device family share a common `variantGroupId`. The frontend groups these sibling records dynamically, allowing the buyer to switch RAM, storage, and region directly from a single product card or detail view while transparently updating price and warranty indicators.

## Tech Stack

- **Core Framework**: React 19, TypeScript
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS v4
- **Animation**: Motion (`motion/react`)
- **Icons**: Lucide React
- **Backend / Services**: Express 4 (Node.js runtime support), Google GenAI SDK
- **Database & Auth (Client SDK)**: Firebase Web SDK v12 (Firestore, Firebase Authentication)

## Project Structure

```text
.
├── firestore.rules               # Firestore access control and security rules
├── firebase.json                 # Firebase deployment and rules configuration
├── firebase-applet-config.json   # Firebase client connection configuration
├── firebase-blueprint.json       # Database schema and index definitions
├── index.html                    # Single-page application entry HTML
├── metadata.json                 # Application configuration and capability flags
├── package.json                  # NPM dependencies and run scripts
├── tsconfig.json                 # TypeScript compiler configuration
├── vite.config.ts                # Vite build and plugin configuration
└── src
    ├── App.tsx                   # Main application root and view controller
    ├── main.tsx                  # React application entry point
    ├── index.css                 # Global CSS and Tailwind CSS directives
    ├── components/               # Reusable presentational and layout components
    ├── context/                  # React contexts (Auth, Cart, Compare, Wishlist)
    ├── data/                     # Structured product, category, and review datasets
    ├── lib/                      # Firebase client initialization and utility modules
    ├── services/                 # Firestore services (products, orders, reviews, wishlist)
    ├── types/                    # TypeScript interfaces, types, and domain models
    └── utils/                    # Formatting helpers (currency, dates, validation)
```

### Folder Purposes
- `src/components/`: Modular UI elements including modals, drawers, cards, header, filters, and forms.
- `src/context/`: State management providers for user sessions, shopping cart, comparison lists, and saved items.
- `src/data/`: Baseline product catalog data covering smartphones, laptops, PC components, monitors, audio, and accessories.
- `src/lib/`: Client SDK configurations and environment validation.
- `src/services/`: Firestore database queries, real-time listeners, and document mutators.
- `src/types/`: Domain-wide TypeScript type definitions for products, specifications, orders, and users.
- `src/utils/`: Number formatting, currency formatting (BDT), and address helpers.

## Getting Started

### Prerequisites
- Node.js (v18.0.0 or higher recommended)
- npm (v9.0.0 or higher)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd <repository-folder>
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Environment Configuration

Create a local environment file based on `.env.example`:

```bash
cp .env.example .env
```

Define the client-side Firebase environment variables in `.env` if connecting to a live Firebase project:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

*Note: The application includes local mock catalog data. If Firebase configuration is omitted, all browsing, cart, comparison, and checkout preview features continue to function in local resilient mode.*

### Development Server

Start the local development server:

```bash
npm run dev
```

The application will be accessible at `http://localhost:3000`.

### Type Checking & Linting

Run TypeScript validation across the codebase:

```bash
npm run lint
```

### Production Build

Generate optimized static assets for deployment:

```bash
npm run build
```

The compiled output will be generated in the `dist/` directory.

### Catalog Seeding & Data Verification

To manually seed baseline categories and products to Cloud Firestore:

```bash
npm run seed
```

To verify the count and document IDs present in Cloud Firestore:

```bash
npm run verify
```

## Firebase Integration Architecture

When configured, the application leverages Firebase services as follows:

- **Authentication**: Firebase Authentication manages customer credentials, session tokens, and role identification.
- **Cloud Firestore**:
  - `products`: Publicly readable catalog with variant group IDs, hardware specifications, and inventory counts.
  - `categories`: Hardware classifications with navigation slugs and icon mappings.
  - `users`: User profiles with shipping addresses and role flags (`customer` / `admin`).
  - `orders`: Order submissions containing customer details, line items, delivery district, and status flags.
  - `reviews`: Product reviews with ratings and helpfulness counts.
  - `users/{uid}/wishlist`: Subcollection for private, user-synchronized saved products.
- **Security Rules (`firestore.rules`)**: Rules enforce role-based access control (RBAC), ensuring public catalog reads, owner-only personal profile access, verified review submissions, and admin-only product updates.

## Screenshots

<!--
Add visual previews of the application below by placing image files in the repository and referencing them here.
-->

| Desktop Catalog View | Product Detail & Variant Switcher |
| :---: | :---: |
| *[Screenshot Placeholder: Desktop Product Catalog]* | *[Screenshot Placeholder: Variant Selection]* |

| Category Specification Comparison | Mobile Responsive View |
| :---: | :---: |
| *[Screenshot Placeholder: Hardware Comparison Table]* | *[Screenshot Placeholder: Mobile Navigation & Cart]* |

## Quality Principles

- **Accurate Product Information**: Strict hardware specification schemas ensure complete technical parameters (RAM, CPU, GPU, panel type, battery capacity) are displayed for each device.
- **No Misleading Imagery**: Image sets represent the actual device category and model without artificial marketing overlays.
- **Transparent Product Variants**: Prices, warranty terms, and stock numbers adjust dynamically based on selected hardware configuration and region.
- **Secure Data Access**: Firestore security rules restrict user profile and wishlist data to the authenticating user, protecting private customer information.

## Roadmap

- Direct payment gateway webhook integration for automated bKash/Nagad merchant verification.
- Multi-image file upload directly from the admin dashboard interface.
- Server-side cursor pagination for catalogs exceeding several thousand SKUs.
- Automated email/SMS order status dispatch notifications.

## License and Contact

- **License**: MIT License or proprietary project license as designated by the repository owner.
- **Maintainer**: Project repository maintainer. For questions or contributions, please open an issue in this repository.

---

### Verification Notes

- All component names, context providers, services, and script commands documented above were verified directly against `package.json`, `src/types/index.ts`, `src/App.tsx`, and project directory trees.
- External production deployment URLs, merchant API keys, and third-party payment gateway credentials are not bundled within this repository and must be configured per deployment environment.
