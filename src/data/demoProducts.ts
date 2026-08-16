import { Product } from '../types';

export const DEMO_PRODUCTS: Product[] = [
  // ==========================================
  // 1. SMARTPHONES & IPHONES
  // ==========================================

  // Apple iPhone 15 Pro Max Group
  {
    id: 'prod-sp-01',
    name: 'Apple iPhone 15 Pro Max (256GB - Natural Titanium)',
    brand: 'Apple',
    category: 'smartphones',
    price: 168999,
    mrp: 179999,
    variantRegion: 'Global',
    variantGroupId: 'iphone-15-pro-max',
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 42,
    stock: 8,
    warranty: '1 Year Apple Official Warranty',
    description: 'Forged in aerospace titanium and featuring the groundbreaking A17 Pro 3nm chip, customizable Action button, and 48MP Pro camera with 5x telephoto optical zoom.',
    isFeatured: true,
    isPopular: true,
    specs: {
      display: '6.7-inch Super Retina XDR OLED 120Hz ProMotion',
      chipset: 'Apple A17 Pro (3nm)',
      ram: '8 GB',
      storage: '256 GB',
      camera: '48MP Main + 12MP Periscope 5x + 12MP Ultra-wide',
      battery: '4422 mAh',
      charging: '25W Fast Charging (USB Type-C 3.2)'
    }
  },
  {
    id: 'prod-sp-01b',
    name: 'Apple iPhone 15 Pro Max (512GB - Natural Titanium)',
    brand: 'Apple',
    category: 'smartphones',
    price: 194999,
    mrp: 205000,
    variantRegion: 'Global',
    variantGroupId: 'iphone-15-pro-max',
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 26,
    stock: 4,
    warranty: '1 Year Apple Official Warranty',
    description: 'Forged in titanium and featuring the groundbreaking A17 Pro chip, 512GB high-speed NVMe storage, and 48MP Pro camera system with ProRes video capture.',
    isFeatured: false,
    isPopular: true,
    specs: {
      display: '6.7-inch Super Retina XDR OLED 120Hz ProMotion',
      chipset: 'Apple A17 Pro (3nm)',
      ram: '8 GB',
      storage: '512 GB',
      camera: '48MP Main + 12MP Periscope 5x + 12MP Ultra-wide',
      battery: '4422 mAh',
      charging: '25W Fast Charging (USB Type-C 3.2)'
    }
  },
  {
    id: 'prod-sp-01c',
    name: 'Apple iPhone 15 Pro Max (256GB - Blue Titanium)',
    brand: 'Apple',
    category: 'smartphones',
    price: 158999,
    mrp: 168000,
    variantRegion: 'Indian',
    variantGroupId: 'iphone-15-pro-max',
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 35,
    stock: 6,
    warranty: '1 Year Apple International Warranty (HN/A)',
    description: 'Direct Indian market import version with physical SIM tray + eSIM support. 100% factory unlocked with 1 Year international Apple warranty.',
    isFeatured: false,
    isPopular: true,
    specs: {
      display: '6.7-inch Super Retina XDR OLED 120Hz ProMotion',
      chipset: 'Apple A17 Pro (3nm)',
      ram: '8 GB',
      storage: '256 GB',
      camera: '48MP Main + 12MP Periscope 5x + 12MP Ultra-wide',
      battery: '4422 mAh',
      charging: '25W Fast Charging (USB Type-C 3.2)'
    }
  },
  {
    id: 'prod-sp-01d',
    name: 'Apple iPhone 15 (128GB - Black)',
    brand: 'Apple',
    category: 'smartphones',
    price: 94999,
    mrp: 102000,
    variantRegion: 'Global',
    images: [
      'https://images.unsplash.com/photo-1678652197831-2d180705cd2c?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 58,
    stock: 14,
    warranty: '1 Year Apple Official Warranty',
    description: 'Featuring the Dynamic Island, 48MP Main camera with 2x Telephoto, and USB-C in a durable color-infused glass and aluminum design.',
    isFeatured: false,
    isPopular: true,
    specs: {
      display: '6.1-inch Super Retina XDR OLED (2000 nits)',
      chipset: 'Apple A16 Bionic (4nm)',
      ram: '6 GB',
      storage: '128 GB',
      camera: '48MP Main + 12MP Ultra-wide',
      battery: '3349 mAh',
      charging: '20W Fast Charging (USB-C)'
    }
  },

  // Samsung Galaxy S24 Ultra Group
  {
    id: 'prod-sp-02',
    name: 'Samsung Galaxy S24 Ultra 5G (12GB/256GB - Titanium Gray)',
    brand: 'Samsung',
    category: 'smartphones',
    price: 154999,
    mrp: 165000,
    variantRegion: 'Global',
    variantGroupId: 'samsung-s24-ultra',
    images: [
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 38,
    stock: 12,
    warranty: '1 Year Samsung Official Warranty',
    description: 'Galaxy AI is here. Circle to Search, Live Call Translation, Note Assist, 200MP Quad Tele camera system, and integrated S-Pen stylus in a titanium frame.',
    isFeatured: true,
    isPopular: true,
    specs: {
      display: '6.8-inch Dynamic LTPO AMOLED 2X 120Hz (2600 nits)',
      chipset: 'Snapdragon 8 Gen 3 for Galaxy (4nm)',
      ram: '12 GB',
      storage: '256 GB',
      camera: '200MP OIS + 50MP 5x Periscope + 10MP 3x + 12MP Ultra-wide',
      battery: '5000 mAh',
      charging: '45W Wired Charging + 15W Wireless'
    }
  },
  {
    id: 'prod-sp-02b',
    name: 'Samsung Galaxy S24 Ultra 5G (12GB/512GB - Titanium Black)',
    brand: 'Samsung',
    category: 'smartphones',
    price: 174999,
    mrp: 185000,
    variantRegion: 'Global',
    variantGroupId: 'samsung-s24-ultra',
    images: [
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 19,
    stock: 5,
    warranty: '1 Year Samsung Official Warranty',
    description: 'Higher storage configuration of Galaxy S24 Ultra with 512GB UFS 4.0 storage, Snapdragon 8 Gen 3, and 200MP Quad Tele camera system.',
    isFeatured: false,
    isPopular: true,
    specs: {
      display: '6.8-inch Dynamic LTPO AMOLED 2X 120Hz (2600 nits)',
      chipset: 'Snapdragon 8 Gen 3 for Galaxy (4nm)',
      ram: '12 GB',
      storage: '512 GB',
      camera: '200MP OIS + 50MP 5x Periscope + 10MP 3x + 12MP Ultra-wide',
      battery: '5000 mAh',
      charging: '45W Wired Charging + 15W Wireless'
    }
  },
  {
    id: 'prod-sp-02c',
    name: 'Samsung Galaxy S24 Ultra 5G (12GB/256GB - Titanium Yellow)',
    brand: 'Samsung',
    category: 'smartphones',
    price: 138999,
    mrp: 148000,
    variantRegion: 'Indian',
    variantGroupId: 'samsung-s24-ultra',
    images: [
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.7,
    reviewCount: 44,
    stock: 9,
    warranty: '1 Year Seller Service Warranty',
    description: 'Indian retail import unit with Snapdragon 8 Gen 3 for Galaxy, dual physical SIM slots, full Samsung Knox security, and complete 5G network band support in Bangladesh.',
    isFeatured: false,
    isPopular: true,
    specs: {
      display: '6.8-inch Dynamic LTPO AMOLED 2X 120Hz (2600 nits)',
      chipset: 'Snapdragon 8 Gen 3 for Galaxy (4nm)',
      ram: '12 GB',
      storage: '256 GB',
      camera: '200MP OIS + 50MP 5x Periscope + 10MP 3x + 12MP Ultra-wide',
      battery: '5000 mAh',
      charging: '45W Wired Charging + 15W Wireless'
    }
  },
  {
    id: 'prod-sp-02d',
    name: 'Samsung Galaxy A55 5G (8GB/128GB - Awesome Navy)',
    brand: 'Samsung',
    category: 'smartphones',
    price: 46999,
    mrp: 49999,
    variantRegion: 'Global',
    images: [
      'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.7,
    reviewCount: 33,
    stock: 16,
    warranty: '1 Year Samsung Official Warranty',
    description: 'Premium metal frame design with 6.6-inch FHD+ Super AMOLED 120Hz display, Exynos 1480 with AMD Xclipse GPU, and IP67 dust/water resistance.',
    isFeatured: false,
    isPopular: false,
    specs: {
      display: '6.6-inch Super AMOLED 120Hz (1000 nits)',
      chipset: 'Exynos 1480 (4nm) with AMD RDNA2 GPU',
      ram: '8 GB',
      storage: '128 GB',
      camera: '50MP OIS Main + 12MP Ultra-wide + 5MP Macro',
      battery: '5000 mAh',
      charging: '25W Fast Charging'
    }
  },
  {
    id: 'prod-sp-02e',
    name: 'Samsung Galaxy A15 5G (6GB/128GB - Blue Black)',
    brand: 'Samsung',
    category: 'smartphones',
    price: 23999,
    mrp: 25999,
    variantRegion: 'Global',
    images: [
      'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.6,
    reviewCount: 38,
    stock: 20,
    warranty: '1 Year Samsung Official Warranty',
    description: '6.5-inch Super AMOLED 90Hz display with Vision Booster, 50MP triple camera system, MediaTek Dimensity 6100+ 5G chip, and massive 5000mAh battery.',
    isFeatured: false,
    isPopular: true,
    specs: {
      display: '6.5-inch Super AMOLED 90Hz (800 nits)',
      chipset: 'MediaTek Dimensity 6100+ (6nm 5G)',
      ram: '6 GB',
      storage: '128 GB',
      camera: '50MP Main + 5MP Ultra-wide + 2MP Macro',
      battery: '5000 mAh',
      charging: '25W Fast Charging'
    }
  },

  // Google Pixel Group
  {
    id: 'prod-sp-06',
    name: 'Google Pixel 8 Pro 5G (12GB/128GB - Obsidian Black)',
    brand: 'Google',
    category: 'smartphones',
    price: 92999,
    mrp: 99000,
    variantRegion: 'Global',
    images: [
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 39,
    stock: 7,
    warranty: '1 Year International Warranty',
    description: 'Engineered by Google with Google Tensor G3 and advanced Gemini AI on-device. Best Take, Magic Editor, Pro Camera controls, and thermometer sensor.',
    isFeatured: true,
    isPopular: true,
    specs: {
      display: '6.7-inch Super Actua LTPO OLED 120Hz (2400 nits)',
      chipset: 'Google Tensor G3 (4nm) + Titan M2 Security',
      ram: '12 GB',
      storage: '128 GB',
      camera: '50MP Octa PD OIS + 48MP 5x Telephoto + 48MP Ultra-wide',
      battery: '5050 mAh',
      charging: '30W Fast Charging + Qi Wireless'
    }
  },
  {
    id: 'prod-sp-06b',
    name: 'Google Pixel 8a 5G (8GB/128GB - Bay Blue)',
    brand: 'Google',
    category: 'smartphones',
    price: 54999,
    mrp: 59000,
    variantRegion: 'Global',
    images: [
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.7,
    reviewCount: 28,
    stock: 11,
    warranty: '1 Year Warranty',
    description: 'Delivers Google flagship AI features at an accessible price. Tensor G3 chip, 120Hz Actua display, 64MP dual rear cameras, and 7 years of OS updates.',
    isFeatured: false,
    isPopular: true,
    specs: {
      display: '6.1-inch Actua OLED 120Hz (2000 nits)',
      chipset: 'Google Tensor G3 (4nm)',
      ram: '8 GB',
      storage: '128 GB',
      camera: '64MP Quad PD OIS + 13MP Ultra-wide',
      battery: '4492 mAh',
      charging: '18W Fast Charging'
    }
  },

  // OnePlus Group
  {
    id: 'prod-sp-07',
    name: 'OnePlus 12 5G (16GB/512GB - Emerald Green)',
    brand: 'OnePlus',
    category: 'smartphones',
    price: 88999,
    mrp: 95000,
    variantRegion: 'Global',
    images: [
      'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 34,
    stock: 8,
    warranty: '1 Year Official Warranty',
    description: 'Flagship killer performance with Snapdragon 8 Gen 3, 4th Gen Hasselblad Camera system, 2K 120Hz ProXDR display, and blazing 100W SUPERVOOC charging.',
    isFeatured: true,
    isPopular: true,
    specs: {
      display: '6.82-inch 2K LTPO AMOLED 120Hz (4500 nits peak)',
      chipset: 'Snapdragon 8 Gen 3 (4nm)',
      ram: '16 GB',
      storage: '512 GB',
      camera: '50MP LYT-808 + 64MP 3x Periscope + 48MP Ultra-wide',
      battery: '5400 mAh',
      charging: '100W SUPERVOOC + 50W AIRVOOC'
    }
  },
  {
    id: 'prod-sp-07b',
    name: 'OnePlus 12R 5G (16GB/256GB - Cool Blue)',
    brand: 'OnePlus',
    category: 'smartphones',
    price: 58999,
    mrp: 63000,
    variantRegion: 'Indian',
    images: [
      'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 46,
    stock: 14,
    warranty: '1 Year Service Warranty',
    description: 'Smooth beyond belief. Powered by Snapdragon 8 Gen 2 with massive 5500mAh battery, 100W charging, and 1.5K 120Hz 4th Gen LTPO ProXDR display.',
    isFeatured: false,
    isPopular: true,
    specs: {
      display: '6.78-inch 1.5K LTPO4 AMOLED 120Hz (4500 nits)',
      chipset: 'Snapdragon 8 Gen 2 (4nm)',
      ram: '16 GB',
      storage: '256 GB',
      camera: '50MP Sony IMX890 OIS + 8MP Ultra-wide + 2MP Macro',
      battery: '5500 mAh',
      charging: '100W SUPERVOOC'
    }
  },

  // Xiaomi & Redmi Group
  {
    id: 'prod-sp-03',
    name: 'Xiaomi 14 Ultra 5G (16GB/512GB - Black Leica Edition)',
    brand: 'Xiaomi',
    category: 'smartphones',
    price: 139999,
    mrp: 149999,
    variantRegion: 'Global',
    variantGroupId: 'xiaomi-14-ultra',
    images: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1585060544812-6b45742d762f?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.7,
    reviewCount: 19,
    stock: 5,
    warranty: '1 Year Xiaomi Official Warranty',
    description: 'Co-engineered with Leica. Features 1-inch Sony LYT-900 main sensor with stepless variable aperture and Snapdragon 8 Gen 3 chipset running Xiaomi HyperOS Global.',
    isFeatured: false,
    isPopular: true,
    specs: {
      display: '6.73-inch LTPO AMOLED 120Hz 1440x3200 (3000 nits)',
      chipset: 'Snapdragon 8 Gen 3 (4nm)',
      ram: '16 GB',
      storage: '512 GB',
      camera: 'Quad 50MP Leica Lens (Main + 3.2x + 5x + Ultra-wide)',
      battery: '5000 mAh',
      charging: '90W HyperCharge + 80W Wireless'
    }
  },
  {
    id: 'prod-sp-05',
    name: 'Xiaomi Redmi Note 13 Pro 5G (8GB/256GB - Midnight Black)',
    brand: 'Xiaomi',
    category: 'smartphones',
    price: 34999,
    mrp: 37999,
    variantRegion: 'Global',
    variantGroupId: 'redmi-note-13-pro',
    images: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1585060544812-6b45742d762f?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 47,
    stock: 18,
    warranty: '1 Year Official Warranty',
    description: 'Features 200MP camera with OIS, 1.5K 120Hz AMOLED curved display, Snapdragon 7s Gen 2 processor, and 67W turbo charging.',
    isFeatured: false,
    isPopular: true,
    specs: {
      display: '6.67-inch CrystalRes 1.5K AMOLED 120Hz (1800 nits)',
      chipset: 'Snapdragon 7s Gen 2 (4nm)',
      ram: '8 GB',
      storage: '256 GB',
      camera: '200MP Main + 8MP Ultra-wide + 2MP Macro',
      battery: '5100 mAh',
      charging: '67W Turbo Charge'
    }
  },
  {
    id: 'prod-sp-05b',
    name: 'Xiaomi Redmi Note 13 (6GB/128GB - Ice Blue)',
    brand: 'Xiaomi',
    category: 'smartphones',
    price: 21999,
    mrp: 23999,
    variantRegion: 'Global',
    variantGroupId: 'redmi-note-13',
    images: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.7,
    reviewCount: 62,
    stock: 24,
    warranty: '1 Year Xiaomi Official Warranty',
    description: '108MP ultra-clear triple camera, 120Hz FHD+ AMOLED ultra-thin bezel screen, Snapdragon 685 processor, and 33W fast charging with 5000mAh battery.',
    isFeatured: false,
    isPopular: true,
    specs: {
      display: '6.67-inch FHD+ AMOLED 120Hz (1800 nits)',
      chipset: 'Snapdragon 685 (6nm Octa-core)',
      ram: '6 GB',
      storage: '128 GB',
      camera: '108MP Main + 8MP Ultra-wide + 2MP Macro',
      battery: '5000 mAh',
      charging: '33W Fast Charging'
    }
  },

  // Nothing Group
  {
    id: 'prod-sp-04',
    name: 'Nothing Phone (2) 5G (12GB/256GB - Dark Grey)',
    brand: 'Nothing',
    category: 'smartphones',
    price: 68999,
    mrp: 74999,
    variantRegion: 'Global',
    images: [
      'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1585060544812-6b45742d762f?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 31,
    stock: 7,
    warranty: '1 Year Official Warranty',
    description: 'Upgraded Glyph Interface, Snapdragon 8+ Gen 1 chipset, 50MP Sony IMX890 dual cameras, and Nothing OS 2.5 with custom widgets.',
    isFeatured: false,
    isPopular: true,
    specs: {
      display: '6.7-inch LTPO OLED 120Hz (1600 nits)',
      chipset: 'Snapdragon 8+ Gen 1 (4nm)',
      ram: '12 GB',
      storage: '256 GB',
      camera: 'Dual 50MP (Sony IMX890 OIS + JN1 Ultra-wide)',
      battery: '4700 mAh',
      charging: '45W PPS Wired + 15W Qi Wireless'
    }
  },
  {
    id: 'prod-sp-04b',
    name: 'Nothing Phone (2a) 5G (8GB/128GB - Milk White)',
    brand: 'Nothing',
    category: 'smartphones',
    price: 38500,
    mrp: 41000,
    variantRegion: 'Global',
    images: [
      'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.6,
    reviewCount: 54,
    stock: 15,
    warranty: '1 Year Official Warranty',
    description: 'Iconic transparent Glyph Interface design powered by custom Dimensity 7200 Pro processor and dynamic 120Hz flexible AMOLED screen.',
    isFeatured: false,
    isPopular: false,
    specs: {
      display: '6.7-inch Flexible AMOLED 120Hz (1300 nits)',
      chipset: 'MediaTek Dimensity 7200 Pro (4nm)',
      ram: '8 GB',
      storage: '128 GB',
      camera: '50MP OIS Main + 50MP Ultra-wide',
      battery: '5000 mAh',
      charging: '45W Fast Charging'
    }
  },

  // ==========================================
  // 2. LAPTOPS & MACBOOKS
  // ==========================================
  {
    id: 'prod-lp-01',
    name: 'Apple MacBook Air M3 (13.6-inch 8-CPU/10-GPU 16GB/512GB - Space Grey)',
    brand: 'Apple',
    category: 'laptops',
    price: 172999,
    mrp: 185000,
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 31,
    stock: 6,
    warranty: '1 Year Apple International Warranty',
    description: 'Superlight unibody aluminum design with up to 18 hours battery life, Liquid Retina display, MagSafe 3 charging, and hardware-accelerated ray tracing.',
    isFeatured: true,
    isPopular: true,
    specs: {
      cpu: 'Apple M3 chip (8-core CPU, 10-core GPU)',
      ram: '16 GB Unified Memory',
      storage: '512 GB SSD',
      screenSize: '13.6-inch Liquid Retina Display (500 nits, P3)',
      battery: 'Up to 18 hours battery life',
      gpu: 'Apple 10-core Integrated GPU'
    }
  },
  {
    id: 'prod-lp-01b',
    name: 'Apple MacBook Pro 14-inch M3 Pro (18GB RAM / 512GB SSD - Space Black)',
    brand: 'Apple',
    category: 'laptops',
    price: 265000,
    mrp: 280000,
    images: [
      'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 5.0,
    reviewCount: 18,
    stock: 4,
    warranty: '1 Year Apple Official Warranty',
    description: 'Extreme workstation performance with Apple M3 Pro 11-core CPU, 14-core GPU, Liquid Retina XDR 120Hz mini-LED display, and all-day battery life.',
    isFeatured: false,
    isPopular: true,
    specs: {
      cpu: 'Apple M3 Pro (11-Core CPU, 14-Core GPU)',
      ram: '18 GB Unified Memory',
      storage: '512 GB High Speed SSD',
      screenSize: '14.2-inch Liquid Retina XDR 120Hz (1600 nits)',
      battery: '70Wh Li-Po (Up to 18 Hours)',
      gpu: 'Apple 14-Core GPU'
    }
  },
  {
    id: 'prod-lp-02',
    name: 'ASUS ROG Zephyrus G14 (Ryzen 9 8945HS / RTX 4070 8GB / 32GB RAM / 1TB SSD / 3K OLED)',
    brand: 'ASUS',
    category: 'laptops',
    price: 245000,
    mrp: 260000,
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 15,
    stock: 3,
    warranty: '2 Years Global Warranty',
    description: 'Ultra-slim CNC aluminum chassis housing AMD Ryzen 9 AI processor, NVIDIA RTX 4070 graphics, and a 3K 120Hz ROG Nebula OLED display.',
    isFeatured: true,
    isPopular: true,
    specs: {
      cpu: 'AMD Ryzen 9 8945HS (8-Core / 16-Thread up to 5.2GHz)',
      gpu: 'NVIDIA GeForce RTX 4070 8GB GDDR6 (90W TGP)',
      ram: '32 GB LPDDR5X-7500',
      storage: '1 TB PCIe 4.0 NVMe SSD',
      screenSize: '14.0-inch 3K (2880 x 1800) OLED 120Hz',
      battery: '73WHrs 4-cell Li-ion'
    }
  },
  {
    id: 'prod-lp-02b',
    name: 'ASUS Zenbook 14 OLED UX3405 (Intel Core Ultra 7 155H / 16GB RAM / 1TB SSD)',
    brand: 'ASUS',
    category: 'laptops',
    price: 162000,
    mrp: 172000,
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 22,
    stock: 6,
    warranty: '2 Years International Warranty',
    description: 'Sleek premium ultrabook featuring Intel Core Ultra 7 with Intel AI Boost NPU, Intel Arc Graphics, and a vibrant 3K 120Hz Lumina OLED touchscreen.',
    isFeatured: false,
    isPopular: true,
    specs: {
      cpu: 'Intel Core Ultra 7 155H (16-Core / 22-Thread up to 4.8GHz)',
      gpu: 'Intel Arc Graphics (Integrated)',
      ram: '16 GB LPDDR5X-7467',
      storage: '1 TB M.2 NVMe PCIe 4.0 SSD',
      screenSize: '14.0-inch 3K (2880x1800) OLED 120Hz',
      battery: '75WHrs 4-cell Li-ion'
    }
  },
  {
    id: 'prod-lp-03',
    name: 'Lenovo Legion Slim 5 (Core i7-13700H / RTX 4060 8GB / 16GB RAM / 1TB SSD)',
    brand: 'Lenovo',
    category: 'laptops',
    price: 158999,
    mrp: 168000,
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.7,
    reviewCount: 22,
    stock: 9,
    warranty: '2 Years Official Warranty',
    description: 'Engineered for gaming and content creation with Legion ColdFront 5.0 cooling, 16-inch WQXGA 165Hz IPS display, and full TGP RTX graphics.',
    isFeatured: false,
    isPopular: true,
    specs: {
      cpu: 'Intel Core i7-13700H (14 Cores / 20 Threads up to 5.0GHz)',
      gpu: 'NVIDIA GeForce RTX 4060 8GB GDDR6 (140W TGP)',
      ram: '16 GB DDR5-5200',
      storage: '1 TB PCIe 4.0 SSD',
      screenSize: '16.0-inch WQXGA (2560x1600) IPS 165Hz',
      battery: '80Wh Battery with Super Rapid Charge'
    }
  },
  {
    id: 'prod-lp-04',
    name: 'Dell XPS 13 Plus 9320 (Core i7-1360P / 16GB LPDDR5 / 512GB SSD / 3.5K OLED Touch)',
    brand: 'Dell',
    category: 'laptops',
    price: 215000,
    mrp: 229000,
    images: [
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 14,
    stock: 5,
    warranty: '2 Years Dell Official Warranty',
    description: 'Futuristic seamless glass touchpad with capacitive touch function row, zero-lattice keyboard, and stunning 3.5K OLED InfinityEdge display.',
    isFeatured: false,
    isPopular: false,
    specs: {
      cpu: 'Intel Core i7-1360P (12 Cores / 16 Threads up to 5.0GHz)',
      gpu: 'Intel Iris Xe Graphics',
      ram: '16 GB LPDDR5 6000MHz',
      storage: '512 GB PCIe 4.0 NVMe SSD',
      screenSize: '13.4-inch 3.5K (3456x2160) OLED Touch (400 nits)',
      battery: '55Wh Battery with 60W Type-C AC Adapter'
    }
  },
  {
    id: 'prod-lp-05',
    name: 'HP Victus 16 Gaming (AMD Ryzen 7 7840HS / RTX 4060 8GB / 16GB RAM / 1TB SSD)',
    brand: 'HP',
    category: 'laptops',
    price: 139999,
    mrp: 148000,
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.7,
    reviewCount: 25,
    stock: 8,
    warranty: '2 Years HP Official Warranty',
    description: 'High performance gaming laptop powered by AMD Zen 4 Ryzen 7 and RTX 4060 with OMEN Tempest Cooling and 16.1-inch FHD 144Hz IPS display.',
    isFeatured: false,
    isPopular: true,
    specs: {
      cpu: 'AMD Ryzen 7 7840HS (8 Cores / 16 Threads up to 5.1GHz)',
      gpu: 'NVIDIA GeForce RTX 4060 8GB GDDR6 (120W TGP)',
      ram: '16 GB DDR5-5600',
      storage: '1 TB PCIe Gen4 NVMe M.2 SSD',
      screenSize: '16.1-inch FHD (1920x1080) IPS 144Hz',
      battery: '70Wh Li-ion polymer'
    }
  },
  {
    id: 'prod-lp-06',
    name: 'Acer Predator Helios Neo 16 (Intel Core i7-14700HX / RTX 4060 8GB / 16GB DDR5 / 1TB SSD)',
    brand: 'Acer',
    category: 'laptops',
    price: 169999,
    mrp: 178000,
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 19,
    stock: 7,
    warranty: '2 Years Acer Official Warranty',
    description: 'High-octane esports gaming laptop with 14th Gen Intel Core i7-14700HX, NVIDIA GeForce RTX 4060, 5th Gen AeroBlade 3D metal fans, and 16-inch WQXGA 165Hz display.',
    isFeatured: false,
    isPopular: true,
    specs: {
      cpu: 'Intel Core i7-14700HX (20 Cores / 28 Threads up to 5.5GHz)',
      gpu: 'NVIDIA GeForce RTX 4060 8GB GDDR6 (140W MGP)',
      ram: '16 GB DDR5-5600',
      storage: '1 TB PCIe Gen4 NVMe M.2 SSD',
      screenSize: '16.0-inch WQXGA (2560x1600) 165Hz IPS sRGB 100%',
      battery: '90Wh 4-cell Li-ion'
    }
  },

  // ==========================================
  // 3. DESKTOP & PC COMPONENTS (RAM, CPU, GPU, SSD, COOLING)
  // ==========================================

  // --- RAM / MEMORY MODULES ---
  {
    id: 'prod-pc-ram-01',
    name: 'Corsair Vengeance RGB 32GB (2x16GB) DDR5 6000MHz CL30 Desktop RAM',
    brand: 'Corsair',
    category: 'pc-components',
    price: 18500,
    mrp: 20000,
    images: [
      'https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 42,
    stock: 22,
    warranty: 'Lifetime Product Warranty',
    description: 'Optimized for Intel XMP 3.0 & AMD EXPO with dynamic ten-zone panoramic RGB lighting and ultra-low latency CL30 timings for high-FPS competitive gaming.',
    isFeatured: true,
    isPopular: true,
    specs: {
      memoryType: 'DDR5 SDRAM 288-pin UDIMM (Dual Channel)',
      clockSpeed: '6000 MHz (CL30-36-36-76)',
      ram: '32 GB (2x16GB)',
      powerDraw: '1.40V XMP/EXPO Profile',
      architecture: 'On-die ECC Power Management IC (PMIC)'
    }
  },
  {
    id: 'prod-pc-ram-02',
    name: 'G.Skill Trident Z5 RGB 32GB (2x16GB) DDR5 6000MHz CL30 Gaming RAM (Silver)',
    brand: 'G.Skill',
    category: 'pc-components',
    price: 19800,
    mrp: 21500,
    images: [
      'https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 5.0,
    reviewCount: 36,
    stock: 15,
    warranty: 'Lifetime Warranty',
    description: 'Flagship DDR5 memory engineered for ultra-high performance on Intel & AMD platforms. Sleek dual-texture aluminum heatspreader with customizable RGB light bar.',
    isFeatured: true,
    isPopular: true,
    specs: {
      memoryType: 'DDR5 288-pin Non-ECC Unbuffered',
      clockSpeed: '6000 MHz (CL30-38-38-96)',
      ram: '32 GB (2x16GB)',
      powerDraw: '1.35V Intel XMP 3.0 Ready'
    }
  },
  {
    id: 'prod-pc-ram-03',
    name: 'Kingston FURY Beast 16GB (1x16GB) DDR5 5600MHz CL40 Desktop RAM',
    brand: 'Kingston',
    category: 'pc-components',
    price: 6999,
    mrp: 7600,
    images: [
      'https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 51,
    stock: 35,
    warranty: 'Lifetime Product Warranty',
    description: 'Plug N Play automatic overclocking at 5600MHz with low-profile aggressive heat spreader design for next-gen gaming builds.',
    isFeatured: false,
    isPopular: true,
    specs: {
      memoryType: 'DDR5 UDIMM 288-Pin',
      clockSpeed: '5600 MHz (CL40-40-40)',
      ram: '16 GB (1x16GB Single Module)',
      powerDraw: '1.25V Plug N Play'
    }
  },
  {
    id: 'prod-pc-ram-04',
    name: 'TeamGroup T-Force Delta RGB 32GB (2x16GB) DDR5 6000MHz CL38 RAM (White)',
    brand: 'TeamGroup',
    category: 'pc-components',
    price: 16900,
    mrp: 18500,
    images: [
      'https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.7,
    reviewCount: 19,
    stock: 12,
    warranty: 'Lifetime Warranty',
    description: 'Stealth aircraft inspired angular heat sink with 120-degree ultra-wide luminous RGB lighting and strengthened PMIC cooling design.',
    isFeatured: false,
    isPopular: false,
    specs: {
      memoryType: 'DDR5 288-Pin Unbuffered DIMM',
      clockSpeed: '6000 MHz (CL38-38-38-78)',
      ram: '32 GB (2x16GB)',
      powerDraw: '1.35V Intel XMP 3.0 / AMD EXPO'
    }
  },

  // --- PROCESSORS / CPU ---
  {
    id: 'prod-pc-cpu-01',
    name: 'Intel Core i7-14700K 14th Gen Processor (20 Cores / 28 Threads Unlocked)',
    brand: 'Intel',
    category: 'pc-components',
    price: 52999,
    mrp: 56000,
    images: [
      'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 45,
    stock: 14,
    warranty: '3 Years Official Warranty',
    description: '20 Cores (8 Performance + 12 Efficient) and 28 Threads. Max Turbo frequency up to 5.6 GHz with LGA1700 socket support and integrated Intel UHD 770 Graphics.',
    isFeatured: false,
    isPopular: true,
    specs: {
      cpu: 'Intel Core i7-14700K (20 Cores / 28 Threads)',
      clockSpeed: '3.4 GHz Base / 5.6 GHz Max Boost',
      architecture: 'Raptor Lake Refresh (LGA 1700)',
      powerDraw: '125W Base / 253W Max Turbo Power'
    }
  },
  {
    id: 'prod-pc-cpu-02',
    name: 'AMD Ryzen 7 7800X3D Gaming Processor (8-Core / 16-Thread with 96MB 3D V-Cache)',
    brand: 'AMD',
    category: 'pc-components',
    price: 54500,
    mrp: 58000,
    images: [
      'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 5.0,
    reviewCount: 63,
    stock: 9,
    warranty: '3 Years Official Warranty',
    description: 'The undisputed king of PC gaming CPUs. Features 2nd generation AMD 3D V-Cache technology with massive 104MB total cache on the AM5 socket.',
    isFeatured: true,
    isPopular: true,
    specs: {
      cpu: 'AMD Ryzen 7 7800X3D (8 Cores / 16 Threads)',
      clockSpeed: '4.2 GHz Base / 5.0 GHz Max Boost',
      architecture: 'Zen 4 5nm (Socket AM5)',
      powerDraw: '120W TDP'
    }
  },

  // --- GRAPHICS CARDS / GPU ---
  {
    id: 'prod-pc-gpu-01',
    name: 'ASUS TUF Gaming GeForce RTX 4070 Super 12GB GDDR6X OC Edition',
    brand: 'ASUS',
    category: 'pc-components',
    price: 94500,
    mrp: 99000,
    images: [
      'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 28,
    stock: 4,
    warranty: '3 Years Replacement Warranty',
    description: 'Powered by Ada Lovelace architecture, DLSS 3.5, Axial-tech dual-ball bearing fans, and military-grade 20K capacitors for bulletproof gaming stability.',
    isFeatured: true,
    isPopular: true,
    specs: {
      gpu: 'NVIDIA GeForce RTX 4070 Super (7168 CUDA Cores)',
      vram: '12 GB GDDR6X (192-bit)',
      clockSpeed: '2595 MHz OC Boost',
      architecture: 'Ada Lovelace 4N with DLSS 3.5 Frame Gen',
      powerDraw: '220W (Recommended 750W PSU)'
    }
  },
  {
    id: 'prod-pc-gpu-02',
    name: 'MSI GeForce RTX 4060 Ti Gaming X 8G GDDR6 Dual Fan',
    brand: 'MSI',
    category: 'pc-components',
    price: 58500,
    mrp: 62000,
    images: [
      'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 21,
    stock: 7,
    warranty: '3 Years Official Warranty',
    description: 'TWIN FROZR 9 thermal design with TORX Fan 5.0, nickel-plated copper baseplate, and subtle Mystic Light RGB illumination for 1080p/1440p max settings.',
    isFeatured: false,
    isPopular: true,
    specs: {
      gpu: 'NVIDIA GeForce RTX 4060 Ti (4352 CUDA Cores)',
      vram: '8 GB GDDR6 (128-bit)',
      clockSpeed: '2655 MHz Boost (MSI Center OC)',
      architecture: 'Ada Lovelace with Ray Tracing & DLSS 3',
      powerDraw: '160W (Recommended 550W PSU)'
    }
  },
  {
    id: 'prod-pc-gpu-03',
    name: 'Gigabyte Radeon RX 7800 XT Gaming OC 16GB GDDR6',
    brand: 'Gigabyte',
    category: 'pc-components',
    price: 76500,
    mrp: 81000,
    images: [
      'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 19,
    stock: 5,
    warranty: '3 Years Official Warranty',
    description: 'Powered by AMD RDNA 3 architecture featuring 16GB high-capacity VRAM, WINDFORCE cooling with 3x alternate spinning fans, and dual BIOS.',
    isFeatured: false,
    isPopular: true,
    specs: {
      gpu: 'AMD Radeon RX 7800 XT (3840 Stream Processors)',
      vram: '16 GB GDDR6 (256-bit)',
      clockSpeed: '2565 MHz Boost Clock',
      architecture: 'AMD RDNA 3 Chiplet Architecture',
      powerDraw: '263W (Recommended 700W PSU)'
    }
  },

  // --- STORAGE / SSD ---
  {
    id: 'prod-pc-ssd-01',
    name: 'Samsung 990 PRO 2TB PCIe 4.0 NVMe M.2 SSD with Heatsink',
    brand: 'Samsung',
    category: 'pc-components',
    price: 24500,
    mrp: 27000,
    images: [
      'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 5.0,
    reviewCount: 48,
    stock: 16,
    warranty: '5 Years Official Warranty',
    description: 'Blazing sequential read speeds up to 7,450 MB/s and writes up to 6,900 MB/s. Equipped with sleek heatsink compatible with PlayStation 5 and high-end desktop PCs.',
    isFeatured: true,
    isPopular: true,
    specs: {
      storage: '2 TB NVMe M.2 2280',
      clockSpeed: '7,450 MB/s Read / 6,900 MB/s Write',
      architecture: 'Samsung In-House Pascal Controller + V-NAND TLC',
      memoryType: 'PCIe Gen 4.0 x4, NVMe 2.0'
    }
  },
  {
    id: 'prod-pc-ssd-02',
    name: 'Western Digital WD_BLACK SN850X 1TB PCIe Gen4 NVMe Gaming SSD',
    brand: 'Western Digital',
    category: 'pc-components',
    price: 13500,
    mrp: 14800,
    images: [
      'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 33,
    stock: 20,
    warranty: '5 Years Official Warranty',
    description: 'Crush load times and slash throttling with speeds up to 7,300 MB/s and WD_BLACK Dashboard Game Mode 2.0.',
    isFeatured: false,
    isPopular: true,
    specs: {
      storage: '1 TB M.2 2280 NVMe',
      clockSpeed: '7,300 MB/s Read / 6,300 MB/s Write',
      memoryType: 'PCIe Gen4 x4',
      architecture: 'SanDisk 112-Layer 3D TLC'
    }
  },
  {
    id: 'prod-pc-ssd-03',
    name: 'Crucial T500 2TB PCIe Gen4 NVMe M.2 SSD with Integrated Heatsink',
    brand: 'Crucial',
    category: 'pc-components',
    price: 21999,
    mrp: 23500,
    images: [
      'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 27,
    stock: 14,
    warranty: '5 Years Official Warranty',
    description: 'Fuel your system performance with up to 7,400MB/s sequential reads and 7,000MB/s writes. Engineered with Micron 232-layer TLC NAND for content creators and hardcore gamers.',
    isFeatured: false,
    isPopular: true,
    specs: {
      storage: '2 TB NVMe M.2 2280',
      clockSpeed: '7,400 MB/s Read / 7,000 MB/s Write',
      memoryType: 'PCIe Gen 4.0 x4, NVMe 2.0',
      architecture: 'Micron 232-Layer 3D TLC NAND with Phison PS5025-E25'
    }
  },
  {
    id: 'prod-pc-cool-01',
    name: 'NZXT Kraken 240 RGB 240mm AIO Liquid CPU Cooler with LCD Display',
    brand: 'NZXT',
    category: 'pc-components',
    price: 18500,
    mrp: 20000,
    images: [
      'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 31,
    stock: 9,
    warranty: '6 Years NZXT Official Warranty',
    description: 'Premium liquid cooler with 1.54-inch square LCD screen for displaying real-time system temps or custom GIFs, Asetek 7th gen pump, and quiet F120 RGB Core fans.',
    isFeatured: false,
    isPopular: false,
    specs: {
      architecture: 'Asetek 7th Gen Pump (800 - 2,800 ± 300 RPM)',
      powerDraw: '12V DC, 0.3A',
      screenSize: '1.54-inch Transflective TFT LCD (240x240)',
      ports: 'Intel LGA 1700/1200 & AMD AM5/AM4 compatible'
    }
  },

  // ==========================================
  // 4. MONITORS & DISPLAYS
  // ==========================================
  {
    id: 'prod-mon-01',
    name: 'MSI MAG 274QRF QD E2 (27-inch WQHD 2K 180Hz Quantum Dot Rapid IPS)',
    brand: 'MSI',
    category: 'monitors',
    price: 43500,
    mrp: 47000,
    images: [
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 26,
    stock: 7,
    warranty: '3 Years Official Warranty',
    description: 'Quantum Dot display technology delivers color accuracy (98% DCI-P3) with 180Hz refresh rate and 0.5ms response time.',
    isFeatured: true,
    isPopular: true,
    specs: {
      screenSize: '27-inch Flat Screen',
      panelType: 'Rapid IPS Quantum Dot',
      resolution: '2560 x 1440 (WQHD 2K)',
      refreshRate: '180Hz (0.5ms GtG)',
      ports: '2x HDMI 2.0b, 1x DisplayPort 1.4, 1x USB Type-C (65W PD)'
    }
  },
  {
    id: 'prod-mon-02',
    name: 'LG UltraGear 27GR75Q-B (27-inch QHD 165Hz IPS Gaming Monitor)',
    brand: 'LG',
    category: 'monitors',
    price: 38999,
    mrp: 42000,
    images: [
      'https://images.unsplash.com/photo-1547082299-de196ea013d6?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.7,
    reviewCount: 18,
    stock: 11,
    warranty: '3 Years Official Warranty',
    description: 'NVIDIA G-Sync Compatible & AMD FreeSync Premium display featuring HDR10 support, 99% sRGB color gamut, and 1ms MBR.',
    isFeatured: false,
    isPopular: false,
    specs: {
      screenSize: '27-inch Flat Screen',
      panelType: 'IPS Display',
      resolution: '2560 x 1440 (QHD)',
      refreshRate: '165Hz (1ms MBR)',
      ports: '2x HDMI 2.0, 1x DisplayPort 1.4, Headphone out'
    }
  },
  {
    id: 'prod-mon-03',
    name: 'ASUS ROG Strix XG27ACS (27-inch 2K 180Hz 1ms Fast IPS Gaming Monitor)',
    brand: 'ASUS',
    category: 'monitors',
    price: 46999,
    mrp: 49999,
    images: [
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 22,
    stock: 6,
    warranty: '3 Years Official Warranty',
    description: 'ELMB Sync technology eliminates ghosting and tearing. Features 133% sRGB, DisplayHDR 400, and integrated mobile phone groove on stand.',
    isFeatured: true,
    isPopular: true,
    specs: {
      screenSize: '27-inch Fast IPS',
      panelType: 'Fast IPS Panel',
      resolution: '2560 x 1440 (2K WQHD)',
      refreshRate: '180Hz (1ms GtG)',
      ports: '1x DisplayPort 1.4, 1x HDMI 2.0, 1x Type-C (DP Alt)'
    }
  },
  {
    id: 'prod-mon-04',
    name: 'Samsung Odyssey G5 G55C (27-inch QHD 165Hz 1000R Curved Gaming Monitor)',
    brand: 'Samsung',
    category: 'monitors',
    price: 34999,
    mrp: 38000,
    images: [
      'https://images.unsplash.com/photo-1547082299-de196ea013d6?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 30,
    stock: 10,
    warranty: '3 Years Official Warranty',
    description: 'Immersive 1000R deep curved screen matching the human field of view. QHD resolution with AMD FreeSync and HDR10 for crystal-clear gaming.',
    isFeatured: false,
    isPopular: true,
    specs: {
      screenSize: '27-inch 1000R Curved',
      panelType: 'VA Panel',
      resolution: '2560 x 1440 (QHD)',
      refreshRate: '165Hz (1ms MPRT)',
      ports: '1x HDMI 2.0, 1x DisplayPort 1.2'
    }
  },
  {
    id: 'prod-mon-05',
    name: 'BenQ MOBIUZ EX2710Q (27-inch 2K QHD 165Hz IPS Gaming Monitor with treVolo Audio)',
    brand: 'BenQ',
    category: 'monitors',
    price: 49500,
    mrp: 53000,
    images: [
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 21,
    stock: 5,
    warranty: '3 Years BenQ Official Warranty',
    description: 'Immersive 165Hz IPS display with HDRi intelligent optimization, 95% DCI-P3 color gamut, and integrated 2.1 channel treVolo speaker system with 5W subwoofer.',
    isFeatured: false,
    isPopular: true,
    specs: {
      screenSize: '27-inch IPS',
      panelType: 'IPS Panel (HDRi Technology)',
      resolution: '2560 x 1440 (2K QHD)',
      refreshRate: '165Hz (1ms MPRT / 2ms GtG)',
      ports: '2x HDMI 2.0, 1x DP 1.4, USB Hub'
    }
  },

  // ==========================================
  // 5. AUDIO & HEADPHONES
  // ==========================================
  {
    id: 'prod-au-01',
    name: 'Sony WH-1000XM5 Wireless Noise Canceling Headphones (Black)',
    brand: 'Sony',
    category: 'audio',
    price: 39500,
    mrp: 43000,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 62,
    stock: 10,
    warranty: '1 Year Brand Warranty',
    description: 'Industry-leading noise canceling with 8 microphones, Auto NC Optimizer, custom 30mm driver unit, crystal clear hands-free calling, and 30-hour battery life.',
    isFeatured: true,
    isPopular: true,
    specs: {
      connectivity: 'Bluetooth 5.2 (LDAC, AAC, SBC)',
      anc: 'Dual Processor V1 & QN1 Active Noise Cancellation',
      battery: '30 Hours ANC ON (3-min quick charge = 3 hrs)',
      weight: '250g Ultralight design'
    }
  },
  {
    id: 'prod-au-02',
    name: 'Apple AirPods Pro (2nd Gen) with MagSafe Case (USB-C)',
    brand: 'Apple',
    category: 'audio',
    price: 29999,
    mrp: 32500,
    images: [
      'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 71,
    stock: 18,
    warranty: '1 Year Official Warranty',
    description: 'Powered by the Apple H2 chip, offering up to 2x more Active Noise Cancellation, Adaptive Audio, Personalized Spatial Audio, and precision finding MagSafe Case.',
    isFeatured: false,
    isPopular: true,
    specs: {
      connectivity: 'Bluetooth 5.3 (Apple H2 Chip)',
      anc: 'Active Noise Cancellation + Adaptive Transparency',
      waterResistance: 'IP54 Sweat and Water Resistant',
      battery: '6 Hours playback (30 Hours with MagSafe Case)'
    }
  },
  {
    id: 'prod-au-03',
    name: 'Bose QuietComfort Ultra Wireless Noise Cancelling Headphones (White Smoke)',
    brand: 'Bose',
    category: 'audio',
    price: 47500,
    mrp: 52000,
    images: [
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 29,
    stock: 6,
    warranty: '1 Year Brand Warranty',
    description: 'World-class active noise cancellation paired with revolutionary Bose Immersive Audio spatialized sound, CustomTune acoustic calibration, and lush comfort.',
    isFeatured: false,
    isPopular: true,
    specs: {
      connectivity: 'Bluetooth 5.3 with Snapdragon Sound (aptX Adaptive)',
      anc: 'CustomTune Bose Active Noise Cancelling + Aware Mode',
      battery: '24 Hours Playback',
      weight: '252g'
    }
  },
  {
    id: 'prod-au-04',
    name: 'Anker Soundcore Space One Active Noise Cancelling Wireless Headphones',
    brand: 'Anker',
    category: 'audio',
    price: 9999,
    mrp: 11500,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.7,
    reviewCount: 44,
    stock: 24,
    warranty: '18 Months Warranty',
    description: '2X stronger voice reduction with upgraded noise cancelling structure. 40mm customized dynamic drivers with Hi-Res Wireless audio and 55 hours playtime.',
    isFeatured: false,
    isPopular: false,
    specs: {
      connectivity: 'Bluetooth 5.3 & AUX (LDAC Hi-Res Audio)',
      anc: 'Adaptive Active Noise Cancellation',
      battery: '40 Hours (ANC ON) / 55 Hours (ANC OFF)',
      weight: '260g'
    }
  },
  {
    id: 'prod-au-05',
    name: 'Marshall Stanmore III Bluetooth Home Speaker (Black)',
    brand: 'Marshall',
    category: 'audio',
    price: 48999,
    mrp: 52000,
    images: [
      'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 35,
    stock: 8,
    warranty: '1 Year Brand Warranty',
    description: 'Iconic Marshall rock-and-roll design featuring a wider soundstage than its predecessor, outward-angled tweeters, dynamic loudness, and Bluetooth 5.2.',
    isFeatured: false,
    isPopular: true,
    specs: {
      connectivity: 'Bluetooth 5.2, 3.5 mm AUX, RCA Input',
      powerDraw: '50W Class D (Woofer) + 2x 15W Class D (Tweeters)',
      weight: '4.25 kg Classic Cabinet Form'
    }
  },

  // ==========================================
  // 6. SMARTWATCHES & WEARABLES
  // ==========================================
  {
    id: 'prod-wa-01',
    name: 'Apple Watch Series 9 GPS (45mm Midnight Aluminum Case with Sport Band)',
    brand: 'Apple',
    category: 'wearables',
    price: 52999,
    mrp: 57000,
    images: [
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 29,
    stock: 7,
    warranty: '1 Year Official Warranty',
    description: 'S9 SiP enables a magic new way to use your watch without touching the screen using Double Tap gesture. 2000 nits display and advanced health sensor metrics.',
    isFeatured: true,
    isPopular: true,
    specs: {
      display: 'Always-On Retina LTPO OLED (2000 nits)',
      connectivity: 'Bluetooth 5.3, Wi-Fi, NFC, GPS',
      waterResistance: '50m Water Resistant / IP6X Dust',
      battery: '18 Hours (36 Hours in Low Power Mode)'
    }
  },
  {
    id: 'prod-wa-02',
    name: 'Samsung Galaxy Watch 6 Classic (47mm Black BT with Rotating Bezel)',
    brand: 'Samsung',
    category: 'wearables',
    price: 36999,
    mrp: 41000,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.7,
    reviewCount: 24,
    stock: 12,
    warranty: '1 Year Official Warranty',
    description: 'Features the beloved rotating physical bezel, sapphire crystal display glass, advanced sleep coaching, ECG monitoring, and BIA body composition analysis.',
    isFeatured: false,
    isPopular: false,
    specs: {
      display: '1.5-inch Super AMOLED 480x480 Sapphire Crystal',
      connectivity: 'Bluetooth 5.3, Wi-Fi, NFC, GPS',
      waterResistance: '5ATM + IP68 / MIL-STD-810H',
      battery: '425 mAh (Up to 40 Hours)'
    }
  },
  {
    id: 'prod-wa-03',
    name: 'Garmin Forerunner 265 GPS Running Smartwatch (AMOLED Display - Black/Aqua)',
    brand: 'Garmin',
    category: 'wearables',
    price: 58500,
    mrp: 63000,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 18,
    stock: 6,
    warranty: '2 Years Garmin Official Warranty',
    description: 'Brilliant AMOLED touchscreen display with training readiness score, multi-band GNSS GPS tracking, HRV status, and up to 13 days of battery life.',
    isFeatured: false,
    isPopular: true,
    specs: {
      display: '1.3-inch Colorful AMOLED (416x416)',
      connectivity: 'Bluetooth, ANT+, Wi-Fi, Multi-Band GPS',
      waterResistance: '5 ATM Swim-rated',
      battery: 'Up to 13 Days (Smartwatch Mode) / 20 Hours (GPS)'
    }
  },

  // ==========================================
  // 7. ACCESSORIES & PERIPHERALS
  // ==========================================
  {
    id: 'prod-ac-01',
    name: 'Anker 737 Power Bank (PowerCore 24K 140W PD 3.1 Fast Charge)',
    brand: 'Anker',
    category: 'accessories',
    price: 13999,
    mrp: 15500,
    images: [
      'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 88,
    stock: 25,
    warranty: '18 Months Warranty',
    description: 'Ultra-powerful 140W two-way charging with 24,000mAh battery capacity. Dynamic smart digital display shows output power and battery health in real-time.',
    isFeatured: false,
    isPopular: true,
    specs: {
      battery: '24,000 mAh Li-ion',
      powerDraw: '140W Max Output (PD 3.1)',
      ports: '2x USB-C PD, 1x USB-A PowerIQ',
      weight: '630g'
    }
  },
  {
    id: 'prod-ac-02',
    name: 'Keychron K2 V2 Wireless Mechanical Keyboard (RGB Gateron Brown Hot-swap)',
    brand: 'Keychron',
    category: 'accessories',
    price: 9800,
    mrp: 11000,
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.8,
    reviewCount: 41,
    stock: 16,
    warranty: '1 Year Warranty',
    description: '75% compact layout wireless mechanical keyboard with dual Mac and Windows OS compatibility, hot-swappable tactile switches, and Bluetooth 5.1.',
    isFeatured: false,
    isPopular: true,
    specs: {
      connectivity: 'Bluetooth 5.1 & Wired Type-C',
      battery: '4000 mAh',
      weight: '790g'
    }
  },
  {
    id: 'prod-ac-03',
    name: 'Logitech MX Master 3S Wireless Performance Mouse (Quiet Clicks / 8K DPI)',
    brand: 'Logitech',
    category: 'accessories',
    price: 11500,
    mrp: 12800,
    images: [
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 5.0,
    reviewCount: 94,
    stock: 18,
    warranty: '1 Year Official Warranty',
    description: 'The master of productivity. 8,000 DPI track-on-glass sensor, MagSpeed electromagnetic scroll wheel, quiet clicks, and cross-computer Logitech Flow.',
    isFeatured: true,
    isPopular: true,
    specs: {
      connectivity: 'Bluetooth Low Energy & Logi Bolt USB Receiver',
      battery: 'Rechargeable Li-Po (500 mAh) up to 70 days',
      weight: '141g Ergonomic Silhouette'
    }
  },
  {
    id: 'prod-ac-04',
    name: 'Razer DeathAdder V3 Pro Ultra-lightweight Wireless Gaming Mouse (63g)',
    brand: 'Razer',
    category: 'accessories',
    price: 14999,
    mrp: 16500,
    images: [
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 37,
    stock: 8,
    warranty: '2 Years Razer Warranty',
    description: '63g ultra-lightweight esports ergonomic form factor equipped with Focus Pro 30K Optical Sensor and Gen-3 Optical Mouse Switches.',
    isFeatured: false,
    isPopular: false,
    specs: {
      connectivity: 'Razer HyperSpeed Wireless & Speedflex USB-C Cable',
      battery: 'Up to 90 hours continuous motion',
      weight: '63g Ultra-lightweight'
    }
  },
  {
    id: 'prod-ac-05',
    name: 'SteelSeries Apex Pro TKL Wireless (OmniPoint 2.0 Adjustable Switches / OLED Screen)',
    brand: 'SteelSeries',
    category: 'accessories',
    price: 28500,
    mrp: 31000,
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80'
    ],
    rating: 4.9,
    reviewCount: 23,
    stock: 7,
    warranty: '2 Years Official Warranty',
    description: 'World fastest gaming keyboard with adjustable actuation switches (0.2mm to 3.8mm), Quantum 2.0 dual wireless, and smart OLED display for settings on-the-fly.',
    isFeatured: false,
    isPopular: true,
    specs: {
      connectivity: 'Quantum 2.0 Dual Wireless (2.4GHz + BT 5.0) & Type-C',
      battery: 'Up to 40 hours wireless playtime',
      weight: '890g Aircraft-grade Aluminum'
    }
  }
];
