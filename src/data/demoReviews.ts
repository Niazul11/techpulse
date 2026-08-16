import { Review } from '../types';

export const INITIAL_DEMO_REVIEWS: Review[] = [
  // iPhone 15 Pro Max
  {
    id: 'rev-ip15pm-1',
    productId: 'p-iphone-15-pro-max',
    userId: 'user-tanjil',
    userName: 'Tanjil Ahmed',
    userEmail: 'tanjil.ahmed@gmail.com',
    rating: 5,
    title: 'Flawless titanium build & insane zoom camera',
    comment: 'Upgraded from 12 Pro. The natural titanium feel is super lightweight compared to stainless steel. 5x telephoto optical zoom captured crisp shots during my Sajek Valley tour. Got 100% genuine BTRC approved official unit with 1-year warranty.',
    verifiedPurchase: true,
    createdAt: '2026-08-10T14:20:00.000Z',
    likes: 8,
    likedBy: [],
    pros: ['Lightweight Titanium', 'Battery easily lasts 1.5 days', '5x Zoom Lens'],
    cons: ['Action button could have multiple gesture triggers']
  },
  {
    id: 'rev-ip15pm-2',
    productId: 'p-iphone-15-pro-max',
    userId: 'user-sabbir',
    userName: 'Sabbir Hossain',
    userEmail: 'sabbir.dev@outlook.com',
    rating: 5,
    title: 'USB-C ProRes log video transfer is game changing',
    comment: 'Using this for freelance tech videography in Dhaka. Recording direct to external SSD via USB-C 10Gbps port is ridiculously fast. Fast 1-day home delivery by TechPulse.',
    verifiedPurchase: true,
    createdAt: '2026-08-04T09:15:00.000Z',
    likes: 5,
    likedBy: []
  },
  {
    id: 'rev-ip15pm-3',
    productId: 'p-iphone-15-pro-max',
    userId: 'user-nadia',
    userName: 'Nadia Rahman',
    userEmail: 'nadia.rahman@yahoo.com',
    rating: 4,
    title: 'Premium daily driver, slight warmth during fast charging',
    comment: 'Display is gorgeous outdoors even under direct midday sun in Gulshan. Only minor point is it gets slightly warm when fast charging with 30W adapter, but cools down quickly.',
    verifiedPurchase: true,
    createdAt: '2026-07-28T18:40:00.000Z',
    likes: 3,
    likedBy: []
  },

  // Samsung Galaxy S24 Ultra
  {
    id: 'rev-s24u-1',
    productId: 'p-s24-ultra',
    userId: 'user-mahmud',
    userName: 'Mahmudul Hasan',
    userEmail: 'mahmud.h@gmail.com',
    rating: 5,
    title: 'Anti-reflective display glass is pure magic',
    comment: 'The flat display + Gorilla Glass Armor anti-reflective coating is hands down the biggest upgrade. S-Pen latency is zero for signing PDF invoices. Paid with bKash and received parcel in Dhanmondi within 4 hours!',
    verifiedPurchase: true,
    createdAt: '2026-08-12T11:05:00.000Z',
    likes: 12,
    likedBy: []
  },
  {
    id: 'rev-s24u-2',
    productId: 'p-s24-ultra',
    userId: 'user-faria',
    userName: 'Faria Alam',
    userEmail: 'faria.alam@gmail.com',
    rating: 5,
    title: 'Nightography and zoom clarity are unbeatable',
    comment: 'Concert shots from the back row looked as if I was standing right at the stage front. Snapdragon 8 Gen 3 handles heavy Genshin Impact at max settings with zero throttling.',
    verifiedPurchase: true,
    createdAt: '2026-08-01T16:30:00.000Z',
    likes: 6,
    likedBy: []
  },

  // MacBook Pro 16 M3 Max
  {
    id: 'rev-mbp16-1',
    productId: 'p-macbook-pro-16-m3-max',
    userId: 'user-rakib',
    userName: 'Rakibul Islam',
    userEmail: 'rakib.video@studio.bd',
    rating: 5,
    title: 'Rendered 8K DaVinci project on battery without breaking a sweat',
    comment: 'I work on heavy 4K/8K color grading and Blender cycles rendering. The M3 Max 36GB unified memory renders timeline effects in real-time. Fans are practically silent. Best workstation purchase this year.',
    verifiedPurchase: true,
    createdAt: '2026-08-11T19:50:00.000Z',
    likes: 15,
    likedBy: []
  },
  {
    id: 'rev-mbp16-2',
    productId: 'p-macbook-pro-16-m3-max',
    userId: 'user-hasan',
    userName: 'Hasan Tanvir',
    userEmail: 'hasan.t@techcorp.io',
    rating: 5,
    title: 'Liquid Retina XDR screen is unmatched',
    comment: '120Hz ProMotion and 1600 nits peak HDR brightness makes video editing and daily coding a joy. Battery lasts 16+ hours of constant VSCode + Docker containers.',
    verifiedPurchase: true,
    createdAt: '2026-07-25T13:10:00.000Z',
    likes: 4,
    likedBy: []
  },

  // ASUS ROG Strix RTX 4090 OC
  {
    id: 'rev-rtx4090-1',
    productId: 'p-rog-strix-rtx-4090',
    userId: 'user-ashik',
    userName: 'Ashiqur Rahman',
    userEmail: 'ashiq.gamer@gmail.com',
    rating: 5,
    title: 'Absolute monster GPU - Cyberpunk 4K Path Tracing at 100+ FPS',
    comment: 'Heatsink is massive (3.5 slots), so make sure your PC case has clearance. Temperatures stay below 62°C under full 450W load. Delivered securely packaged with bubble wrap in Chattogram.',
    verifiedPurchase: true,
    createdAt: '2026-08-09T20:15:00.000Z',
    likes: 9,
    likedBy: []
  },

  // Samsung Odyssey OLED G9
  {
    id: 'rev-g9-1',
    productId: 'p-odyssey-oled-g9',
    userId: 'user-mushfiq',
    userName: 'Mushfiqur Rahim',
    userEmail: 'mushfiq.dev@gmail.com',
    rating: 5,
    title: '49-inch 240Hz Dual QHD OLED is breathtaking',
    comment: 'Replaced my dual 27-inch setup with this seamless curved monster. True 0.03ms response time and infinite OLED contrast makes racing sims and coding side-by-side effortless.',
    verifiedPurchase: true,
    createdAt: '2026-08-07T15:20:00.000Z',
    likes: 7,
    likedBy: []
  },

  // Sony WH-1000XM5
  {
    id: 'rev-xm5-1',
    productId: 'p-sony-wh1000xm5',
    userId: 'user-ayesha',
    userName: 'Ayesha Siddika',
    userEmail: 'ayesha.s@gmail.com',
    rating: 5,
    title: 'Best Noise Cancellation for Dhaka Traffic & Flights',
    comment: 'Completely silences Dhaka street traffic and AC hum in my office. LDAC codec streaming with Apple Music Lossless sounds warm and crystal clear. Comfortable memory foam ear cushions.',
    verifiedPurchase: true,
    createdAt: '2026-08-13T10:45:00.000Z',
    likes: 11,
    likedBy: []
  },

  // Google Pixel 8 Pro
  {
    id: 'rev-p8p-1',
    productId: 'p-pixel-8-pro',
    userId: 'user-kamrul',
    userName: 'Kamrul Hassan',
    userEmail: 'kamrul.photo@gmail.com',
    rating: 5,
    title: 'Pure Android & Best Real-World Photography',
    comment: 'Skin tones, Magic Editor, and Best Take computational photography are unmatched. 7 years of promised OS updates give peace of mind. Fast delivery to Uttara.',
    verifiedPurchase: true,
    createdAt: '2026-08-06T14:10:00.000Z',
    likes: 6,
    likedBy: []
  },

  // ASUS ROG Zephyrus G14
  {
    id: 'rev-g14-1',
    productId: 'p-zephyrus-g14',
    userId: 'user-saif',
    userName: 'Saif Uddin',
    userEmail: 'saif.u@gmail.com',
    rating: 5,
    title: 'The perfect portable gaming laptop with OLED',
    comment: 'CNC aluminum chassis is ultra slim (1.5kg) yet packs RTX 4070 power. The 3K 120Hz OLED screen has 100% DCI-P3 coverage. Ideal for university & gaming on the go.',
    verifiedPurchase: true,
    createdAt: '2026-08-03T18:25:00.000Z',
    likes: 8,
    likedBy: []
  }
];
