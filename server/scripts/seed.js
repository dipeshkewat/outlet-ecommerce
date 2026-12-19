require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Settings = require('../models/Settings');
const Order = require('../models/Order');
const Review = require('../models/Review');

const CATEGORIES_DATA = [
  { name: 'Electronics', slug: 'electronics', icon: 'Headphones', description: 'Smart audio, gadgets, and everyday tech essentials.' },
  { name: 'Fashion', slug: 'fashion', icon: 'Shirt', description: 'Timeless wardrobe staples and modern apparel.' },
  { name: 'Home & Living', slug: 'home-living', icon: 'Home', description: 'Minimalist decor, coffee gear, and cozy essentials.' },
  { name: 'Beauty', slug: 'beauty', icon: 'Sparkles', description: 'Clean skincare and daily self-care formulas.' },
  { name: 'Sports', slug: 'sports', icon: 'Dumbbell', description: 'Activewear, bottles, and fitness accessories.' },
  { name: 'Travel & Bags', slug: 'travel-bags', icon: 'Briefcase', description: 'Durable backpacks, luggage, and organizers.' },
  { name: 'Books', slug: 'books', icon: 'BookOpen', description: 'Curated reads on design, business, and mindful living.' },
  { name: 'Accessories', slug: 'accessories', icon: 'Watch', description: 'Watches, sunglasses, and everyday carry.' },
];

function buildProducts(catMap) {
  return [
    {
      name: 'Noise Cancelling Wireless Headphones',
      slug: 'noise-cancelling-wireless-headphones',
      description: 'Active noise cancellation with 40-hour battery life, plush memory-foam ear cushions, and crisp studio-grade drivers for work or travel.',
      price: 499900,
      mrp: 649900,
      categoryId: catMap['electronics'],
      stock: 24,
      sku: 'NC-HD-101',
      rating: 4.8,
      numReviews: 2,
      isFeatured: true,
      isNewArrival: false,
      images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80' }],
    },
    {
      name: 'Olive Linen Casual Shirt',
      slug: 'olive-linen-casual-shirt',
      description: 'Breathable 100% European flax linen shirt tailored for a relaxed everyday silhouette. Pre-washed for softness from day one.',
      price: 179900,
      mrp: 239900,
      categoryId: catMap['fashion'],
      stock: 35,
      sku: 'OL-SH-204',
      rating: 4.7,
      numReviews: 1,
      isFeatured: true,
      isNewArrival: true,
      images: [{ url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80' }],
    },
    {
      name: 'Minimalist Niacinamide Glow Serum',
      slug: 'minimalist-niacinamide-glow-serum',
      description: 'Dermatologist-tested 10% Niacinamide + Zinc daily serum that refines pores, balances oil, and brightens skin tone.',
      price: 69900,
      mrp: 89900,
      categoryId: catMap['beauty'],
      stock: 48,
      sku: 'MN-SR-302',
      rating: 4.9,
      numReviews: 1,
      isFeatured: true,
      isNewArrival: false,
      images: [{ url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80' }],
    },
    {
      name: 'Compact Drip Coffee Maker',
      slug: 'compact-drip-coffee-maker',
      description: 'Sleek countertop coffee brewer with reusable stainless filter, keep-warm carafe, and 600ml capacity for fresh morning brews.',
      price: 329900,
      mrp: 449900,
      categoryId: catMap['home-living'],
      stock: 14,
      sku: 'CM-CF-405',
      rating: 4.6,
      numReviews: 1,
      isFeatured: true,
      isNewArrival: false,
      images: [{ url: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80' }],
    },
    {
      name: 'Urban Commuter Travel Backpack',
      slug: 'urban-commuter-travel-backpack',
      description: 'Water-resistant ballistic nylon backpack with padded 16-inch laptop sleeve, hidden passport pocket, and ergonomic straps.',
      price: 249900,
      mrp: 319900,
      categoryId: catMap['travel-bags'],
      stock: 19,
      sku: 'UB-BP-509',
      rating: 4.8,
      numReviews: 1,
      isFeatured: true,
      isNewArrival: true,
      images: [{ url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80' }],
    },
    {
      name: 'AMOLED Smart Fitness Watch',
      slug: 'amoled-smart-fitness-watch',
      description: 'Always-on AMOLED display with heart-rate tracking, SpO2 sensor, 100+ workout modes, and 10-day battery life.',
      price: 399900,
      mrp: 549900,
      categoryId: catMap['electronics'],
      stock: 4,
      sku: 'SW-AM-112',
      rating: 4.5,
      numReviews: 0,
      isFeatured: false,
      isNewArrival: true,
      images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80' }],
    },
    {
      name: 'Structured Vegan Leather Tote Bag',
      slug: 'structured-vegan-leather-tote-bag',
      description: 'Spacious everyday carryall crafted from pebbled vegan leather with gold-tone hardware and interior zip organizer.',
      price: 219900,
      mrp: 289900,
      categoryId: catMap['fashion'],
      stock: 16,
      sku: 'VL-TB-215',
      rating: 4.7,
      numReviews: 0,
      isFeatured: false,
      isNewArrival: true,
      images: [{ url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80' }],
    },
    {
      name: 'Nordic Ceramic Table Lamp',
      slug: 'nordic-ceramic-table-lamp',
      description: 'Warm ambient bedside lamp with matte ceramic base and linen drum shade. Includes warm-white LED bulb.',
      price: 189900,
      mrp: 249900,
      categoryId: catMap['home-living'],
      stock: 11,
      sku: 'NC-LP-418',
      rating: 4.6,
      numReviews: 0,
      isFeatured: false,
      isNewArrival: true,
      images: [{ url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80' }],
    },
    {
      name: 'Insulated Stainless Steel Flask (750ml)',
      slug: 'insulated-stainless-steel-flask',
      description: 'Double-wall vacuum insulated bottle that keeps drinks cold for 24 hours or hot for 12 hours. BPA-free matte finish.',
      price: 89900,
      mrp: 119900,
      categoryId: catMap['sports'],
      stock: 40,
      sku: 'SS-FL-601',
      rating: 4.8,
      numReviews: 0,
      isFeatured: false,
      isNewArrival: false,
      images: [{ url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80' }],
    },
    {
      name: 'Classic Polarized Wayfarer Sunglasses',
      slug: 'classic-polarized-wayfarer-sunglasses',
      description: 'UV400 polarized lenses in a lightweight acetate frame. Includes hard protective case and microfiber cloth.',
      price: 129900,
      mrp: 169900,
      categoryId: catMap['accessories'],
      stock: 3,
      sku: 'PW-SG-803',
      rating: 4.4,
      numReviews: 0,
      isFeatured: false,
      isNewArrival: false,
      images: [{ url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80' }],
    },
    {
      name: 'The Design of Everyday Living (Hardcover)',
      slug: 'design-of-everyday-living-hardcover',
      description: 'A beautifully illustrated hardcover exploring functional architecture, calm interiors, and intentional product design.',
      price: 79900,
      mrp: 99900,
      categoryId: catMap['books'],
      stock: 28,
      sku: 'BK-DL-701',
      rating: 4.9,
      numReviews: 0,
      isFeatured: false,
      isNewArrival: true,
      images: [{ url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80' }],
    },
    {
      name: 'White Minimalist Court Sneakers',
      slug: 'white-minimalist-court-sneakers',
      description: 'Clean low-top leather sneakers with cushioned Ortholite insoles and durable rubber cupsole for all-day comfort.',
      price: 299900,
      mrp: 379900,
      categoryId: catMap['fashion'],
      stock: 15,
      sku: 'CS-SN-220',
      rating: 4.7,
      numReviews: 0,
      isFeatured: true,
      isNewArrival: true,
      images: [{ url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80' }],
    },
  ];
}

async function seedDatabase() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return false;
  }

  // 1. Settings
  await Settings.create({
    storeName: 'Outlet',
    supportEmail: 'support@novacart.in',
    currency: 'INR',
    lowStockThreshold: 5,
    deliveryCharge: 4900, // ₹49
    freeShippingThreshold: 99900, // ₹999
  });

  // 2. Users (Admin & Customer)
  const adminHash = await bcrypt.hash('Admin@123', 10);
  const customerHash = await bcrypt.hash('Customer@123', 10);

  await User.create({
    name: 'Store Admin',
    email: 'admin@novacart.in',
    passwordHash: adminHash,
    role: 'admin',
    phone: '+91 98765 00001',
  });

  const customer = await User.create({
    name: 'Aarav Sharma',
    email: 'customer@novacart.in',
    passwordHash: customerHash,
    role: 'customer',
    phone: '+91 98765 43210',
    addresses: [
      {
        label: 'Home',
        fullName: 'Aarav Sharma',
        phone: '+91 98765 43210',
        street: '42 MG Road, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
        country: 'India',
        isDefault: true,
      },
    ],
  });

  // 3. Categories
  const createdCategories = await Category.insertMany(CATEGORIES_DATA);
  const catMap = Object.fromEntries(createdCategories.map((c) => [c.slug, c._id]));

  // 4. Products
  const products = await Product.insertMany(buildProducts(catMap));

  // 5. Coupons
  const now = new Date();
  const nextYear = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  await Coupon.insertMany([
    {
      code: 'WELCOME10',
      discountType: 'percentage',
      discountValue: 10,
      minCartValue: 49900,
      startAt: now,
      expiresAt: nextYear,
      usageLimit: 500,
      isActive: true,
    },
    {
      code: 'FLAT150',
      discountType: 'fixed',
      discountValue: 15000,
      minCartValue: 149900,
      startAt: now,
      expiresAt: nextYear,
      usageLimit: 200,
      isActive: true,
    },
  ]);

  // 6. Sample Delivered Order & Verified Review for demonstration
  const sampleOrder = await Order.create({
    orderNumber: 'ORD-100101',
    userId: customer._id,
    items: [
      {
        productId: products[0]._id,
        name: products[0].name,
        price: products[0].price,
        quantity: 1,
        image: products[0].images[0].url,
      },
      {
        productId: products[2]._id,
        name: products[2].name,
        price: products[2].price,
        quantity: 1,
        image: products[2].images[0].url,
      },
    ],
    addressSnapshot: {
      fullName: 'Aarav Sharma',
      phone: '+91 98765 43210',
      street: '42 MG Road, Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560038',
      country: 'India',
    },
    totals: {
      subtotal: products[0].price + products[2].price,
      discount: 0,
      deliveryCharge: 0,
      total: products[0].price + products[2].price,
    },
    paymentMethod: 'cod',
    orderStatus: 'Delivered',
    paymentStatus: 'paid',
    stockDeducted: true,
    statusHistory: [
      { status: 'Confirmed', note: 'Order placed with Cash on Delivery.' },
      { status: 'Processing', note: 'Packed at warehouse.' },
      { status: 'Shipped', note: 'Dispatched via courier.' },
      { status: 'Delivered', note: 'Delivered to customer.' },
    ],
  });

  await Review.create([
    {
      userId: customer._id,
      productId: products[0]._id,
      rating: 5,
      comment: 'Amazing sound clarity and comfort. Battery easily lasts the whole week!',
    },
    {
      userId: customer._id,
      productId: products[2]._id,
      rating: 5,
      comment: 'Lightweight texture and absorbs quickly without feeling sticky.',
    },
  ]);

  console.log(`Seeded database with ${createdCategories.length} categories, ${products.length} products, and sample order ${sampleOrder.orderNumber}.`);
  return true;
}

async function seedDatabaseIfEmpty() {
  return seedDatabase();
}

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await seedDatabase();
      console.log('Seed script completed.');
    } catch (err) {
      console.error('Seed error:', err);
      process.exit(1);
    } finally {
      await disconnectDB();
    }
  })();
}

module.exports = { seedDatabaseIfEmpty };
