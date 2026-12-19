# Outlet — MERN E-Commerce Platform with Admin Dashboard

A full-stack e-commerce web application built with **MongoDB, Express.js, React.js, and Node.js** (JavaScript), featuring a modern customer storefront and a protected role-based Admin Dashboard.

## Key Features

### Customer Storefront
- **Home Page**: Editorial hero banner, category icon strip, featured deals, promo banners, new arrivals, customer testimonials, and newsletter signup.
- **Product Discovery**: Search, category filtering, price range filtering, sorting, and pagination.
- **Product Details**: Image gallery, stock availability, quantity selector, wishlist toggle, and verified-buyer reviews.
- **Shopping Cart & Checkout**: Persistent cart, coupon validation (`WELCOME10`, `FLAT150`), saved delivery addresses, Cash on Delivery (COD), and Razorpay online payment (test mode with backend signature verification).
- **Account & Orders**: Profile editing, address management, password change, order history, visual order timeline, and order cancellation with automatic stock restoration.

### Admin Dashboard (`/admin`)
- **Overview**: KPI cards (Total Revenue, Total Orders, Pending Orders, Customers, Low Stock), sales trend chart (Recharts), low-stock alerts, and recent orders.
- **Catalog Management**: Create/edit/deactivate/delete products (with Cloudinary upload or URL support) and manage categories.
- **Orders & Inventory**: Filter orders, enforce valid status transitions, and adjust stock levels.
- **Coupons, Reviews, Reports & Settings**: Create discount codes, moderate reviews, export sales reports to CSV, and configure delivery/shipping thresholds.

---

## Folder Structure

```text
Ecom-Outlet/
├── client/                 # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── admin/          # Admin dashboard layout and management pages
│   │   ├── components/     # Navbar, Footer, ProductCard, ProtectedRoute, StateFeedback
│   │   ├── context/        # AuthContext, CartContext
│   │   ├── pages/          # Customer storefront pages
│   │   ├── services/       # Axios API client
│   │   └── utils/          # INR formatting & status styles
│   └── .env.example
├── server/                 # Node.js + Express + Mongoose backend
│   ├── config/             # MongoDB, Cloudinary, Razorpay setup
│   ├── controllers/        # Business logic (auth, products, cart, orders, payments, admin)
│   ├── middleware/         # JWT HTTP-only cookie auth, role checks, error handler, multer
│   ├── models/             # Mongoose schemas (User, Product, Category, Cart, Order, Payment, Review, Coupon, Wishlist, Settings)
│   ├── routes/             # Express API routes
│   ├── scripts/            # Database seeder (seed.js)
│   └── utils/              # Decimal-safe paise pricing & coupon helpers
└── .gitignore
```

---

## Setup & Running Locally

### 1. Configure Environment Variables
Copy the example env files:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Update `server/.env` with your `MONGO_URI`, `JWT_SECRET`, and (optionally) `CLOUDINARY_*` and `RAZORPAY_*` test credentials.
> **Note for quick local development:** If no local MongoDB server is running on `MONGO_URI`, the backend automatically falls back to `mongodb-memory-server` in development mode and seeds sample data automatically.

### 2. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 3. Start Backend & Frontend
In terminal 1 (Backend on `http://localhost:5000`):
```bash
cd server
npm run dev
```

In terminal 2 (Frontend on `http://localhost:5173`):
```bash
cd client
npm run dev
```

### 4. Demo Accounts (Seeded Automatically)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@novacart.in` | `Admin@123` |
| **Customer** | `customer@novacart.in` | `Customer@123` |

### Sample Coupons
- `WELCOME10` — 10% off on orders of ₹499 or more
- `FLAT150` — ₹150 off on orders of ₹1,499 or more
