# ShreeHub — Product Requirements Document

## Original Problem Statement
Build a premium kids' clothing e-commerce website for the **ShreeHub** brand (ages 0–5 yrs) using the brand's signature pink (#F27D97) and seafoam (#93CEBF) palette. Includes product catalog, shopping cart with Razorpay payments + WhatsApp inquiry, JWT auth, order tracking, size guide calculator, admin dashboard, object storage for product images, and Resend email service.

## Architecture
- **Frontend**: React 19, Tailwind, Shadcn UI, Framer Motion, Lucide icons (no TS)
- **Backend**: FastAPI + Motor (async MongoDB)
- **Auth**: JWT via bcrypt + httpOnly cookies (with Bearer fallback)
- **Storage**: Emergent Object Storage
- **Payments**: Razorpay (frontend SDK + backend signature verification)
- **Email**: Resend (transactional)
- **Fonts**: Outfit (display) + Montserrat (body)

## User Personas
1. **Parent / Gift Buyer** — wants premium quality, fast trust signals, easy size selection
2. **Admin** — manages products, inventory, orders

## Core Requirements (Static)
- Premium editorial e-commerce aesthetic on stark white
- Hero, Promise Pillars, Featured Products, Community section on Home
- Catalog with category/color/search filters
- Product detail with image gallery, size selector, Add-to-Cart, Buy-Now, WhatsApp inquiry
- Cart + Checkout with Razorpay / COD / WhatsApp options
- About, Contact (with Resend email), Size Guide (with calculator)
- Account page with order history
- Admin dashboard with product CRUD, image upload, order status updates

## What's Implemented (2026-02-27)
- ✅ JWT auth (register, login, logout, /me, refresh) + httpOnly cookies + Bearer
- ✅ Admin & test customer seeded; idempotent password sync
- ✅ Products CRUD with admin RBAC; 6 sample products auto-seeded
- ✅ Image upload via Emergent object storage; gallery serving via /api/files
- ✅ Cart (localStorage) + Orders (server) with INR-formatted totals
- ✅ Checkout with Razorpay (placeholder keys → 503 graceful), COD, WhatsApp
- ✅ Razorpay signature verification + order status sync
- ✅ Contact form persists message + sends email via Resend (mock-logged until key added)
- ✅ Size Guide with calculator (height + weight → recommended size)
- ✅ Account: orders list with color-coded status badges
- ✅ Admin Dashboard: product CRUD modal with image upload + order status select
- ✅ Polished UI: hero, promise pillars, featured grid, community strip, footer

## Backlog (P0)
- Replace Razorpay PLACEHOLDER keys (frontend + backend) with real test keys
- Replace Resend PLACEHOLDER API key with real key (verify sender domain)

## Backlog (P1)
- Stock decrement on order creation + low-stock alerts
- Brute-force login lockout (5 fails / 15 min)
- Forgot-password / reset-password flow (UI for existing endpoint pending)
- Email order confirmation HTML template polish
- SEO meta tags + Open Graph
- Free-shipping threshold banner

## Backlog (P2)
- Product reviews + star ratings
- Wishlist
- Coupons / discount codes
- Newsletter signup → Resend audience
- Multi-image per product variant
- Sitemap + analytics
