# Reusable Restaurant QR Ordering System

A complete, production-ready, **single-restaurant** QR ordering website template powered by **React 19 + Vite + TypeScript** and **Firebase** (Firestore, Authentication, Storage, Cloud Functions, Hosting).

Customize branding, theme colors, menu, prices, food photos, tables, and QR codes entirely from the built-in **Admin Dashboard** — no source code edits needed per client.

## Features
- **Customer Interface** (`/`, `/menu?t=<token>`, `/cart`, `/order`): Mobile-first ordering, auto table detection via secure public QR tokens, search & dietary/price filters, availability badges, order notes, guest checkout (no account required), and live order status tracking.
- **Reception Dashboard** (`/reception`): Authenticated real-time order feed (`onSnapshot`), status workflow (`Pending → Accepted → Preparing → Ready → Served / Rejected`), status filters, and deduplicated Web Audio chime notifications.
- **Admin Dashboard** (`/admin`): Protected owner panel for restaurant settings & theme colors, logo/banner uploads, category & menu item CRUD with food image uploads, table management with unique PNG/SVG/printable QR codes, and full order history.
- **Security**: Immutable order item snapshots, server-side price/tax/total validation via Cloud Functions (`placeOrder`), secret tracking tokens (`getOrderStatus`), role-based Firestore & Storage security rules.
- **Demo Mode Fallback**: If `.env` is not configured with Firebase credentials yet, the app runs seamlessly using browser `localStorage` + `BroadcastChannel` so you can preview and test the full workflow across tabs before connecting Firebase.

## Local Development
```bash
npm install
npm run dev
```

## Deploying for a Client
See [CLIENT_SETUP_GUIDE.md](./CLIENT_SETUP_GUIDE.md) for the complete beginner-friendly setup, Firebase configuration, deployment, testing, and client handover guide.
