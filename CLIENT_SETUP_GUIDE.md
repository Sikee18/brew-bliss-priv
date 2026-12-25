# Client Setup, Firebase Deployment & Handover Guide

This project is a **reusable single-restaurant QR ordering template**.
It is **not** a multi-tenant SaaS — every restaurant client gets their own independent copy, Firebase project, database, login accounts, branding, menu, and QR codes.

---

## Quick Overview of Routes

| Route | Who uses it | Purpose |
| --- | --- | --- |
| `/` | Customers | Branded restaurant home page & featured menu |
| `/menu?t=<token>` | Customers | Table-specific digital menu (from QR scan) |
| `/cart` | Customers | Cart review, order notes & checkout |
| `/order?id=...&token=...` | Customers | Order confirmation & live status tracking |
| `/reception` | Reception / Kitchen | Real-time orders, sound alert, status updates |
| `/admin` | Owner / Admin | Branding, theme colors, menu CRUD, tables & QR generator, order history |

---

## Step-by-Step: Onboarding a New Restaurant Client

### 1. Duplicate This Master Project
Copy this folder into a new project folder for the client (e.g., `client-bistro-bella/`).
Install dependencies:
```bash
npm install
cd functions
npm install
cd ..
```

### 2. Create a Firebase Project (Under the Client's Google Account)
1. Go to https://console.firebase.google.com/
2. Create a new project for the client (e.g., `bistro-bella-qr`).
3. Enable these Firebase services:
   - **Authentication** → Sign-in method → Enable **Email/Password**.
   - **Cloud Firestore** → Create database in **Production mode** (choose a region near the restaurant, e.g., `asia-south1`).
   - **Firebase Hosting** → Ready to deploy.
   - **Firebase Storage** *(optional on Spark; if prompted for Blaze, paste image URLs directly in Admin → Menu/Settings).*
   - **Cloud Functions** *(optional — only needed if you set `VITE_USE_CLOUD_FUNCTIONS=true` on the Blaze plan for server-side price validation).*

> **Spark (Free Plan) Mode (Default):** Keep `VITE_USE_CLOUD_FUNCTIONS=false` in `.env`. Orders and real-time customer tracking (`orderStatus/{trackingToken}`) work directly with Firestore — no billing card required.
>
> **Blaze (Recommended for Paying Clients):** Upgrade the client's project to Blaze (still includes the full free tier), deploy `functions`, set `VITE_USE_CLOUD_FUNCTIONS=true`, and lock `orders` creation in `firestore.rules` to `allow create: if false;`.

### 3. Configure Environment Variables (`.env`)
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. In Firebase Console → **Project Settings** → **Your Apps** → click **Web (`</>`)** to register a web app.
3. Paste the public Firebase config values into `.env`:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
4. **Never** put Firebase Admin SDK service account JSON keys inside `.env` or `src/`.

### 4. Connect Firebase CLI & Deploy
Copy `.firebaserc.example` to `.firebaserc` and replace the project ID with your client's Firebase Project ID.

Install Firebase CLI if needed, log in, and deploy:
```bash
npm install -g firebase-tools
firebase login
npm run build
firebase deploy --only firestore:rules,firestore:indexes,storage,functions,hosting
```

*(Optional: If you changed `region` in `functions/src/index.ts`, make sure `VITE_FIREBASE_FUNCTIONS_REGION` in `.env` matches it.)*

### 5. Create the Owner (Admin) and Reception Staff Accounts
1. Go to **Firebase Console → Authentication → Users → Add user**.
2. Create:
   - Owner email/password (e.g., `owner@clientrestaurant.com`)
   - Reception email/password (e.g., `reception@clientrestaurant.com`)
3. Copy each user's **UID**.
4. In **Firestore Database**, create a collection named `users`, and create a document with **Document ID = the user's UID**:
   - For the **Owner / Admin**:
     ```json
     {
       "uid": "<OWNER_UID>",
       "email": "owner@clientrestaurant.com",
       "displayName": "Restaurant Owner",
       "role": "admin",
       "active": true
     }
     ```
   - For **Reception Staff**:
     ```json
     {
       "uid": "<RECEPTION_UID>",
       "email": "reception@clientrestaurant.com",
       "displayName": "Reception Desk",
       "role": "reception",
       "active": true
     }
     ```
*(After the first admin logs in, you can also call the `setStaffRole` Cloud Function to keep Firebase Auth custom claims in sync.)*

### 6. Customize Branding, Menu & QR Codes (No Code Edits!)
1. Open `https://<your-client-domain>/admin` and log in as the Admin.
2. *(Optional)* In **Overview** or **Settings**, click **Seed Sample Data** to load starter categories, dishes, and tables.
3. In **Settings**:
   - Set restaurant name, tagline, description, phone, email, address, hours, currency symbol, and tax %.
   - Upload the client's **Logo** and **Cover/Banner**.
   - Pick a theme preset or exact brand colors.
   - Click **Save Restaurant Settings**.
4. In **Menu**:
   - Add/edit/reorder/hide categories.
   - Add/edit menu items, prices, veg/non-veg type, photos, and availability.
5. In **Tables & QR**:
   - Create each dining table (each gets a unique random public QR token).
   - Preview, download **PNG** or **SVG**, or click **Print All Active QR Cards**.

### 7. End-to-End Test Checklist Before Handover
- [ ] Admin can log in to `/admin` and reception staff **cannot** access `/admin`.
- [ ] Admin updates restaurant name, logo, and theme color → customer site updates live.
- [ ] Admin adds a category and menu item with photo and price.
- [ ] Admin creates a table and prints/opens its QR link (`/menu?t=<token>`).
- [ ] Customer opens QR link on mobile → table badge appears automatically.
- [ ] Customer adds items + order notes → places order without creating an account.
- [ ] Order appears in Firestore and triggers the **audible chime** in `/reception` (once only).
- [ ] Reception clicks **Accept** → **Preparing** → **Ready** → **Served**.
- [ ] Customer order tracking page (`/order?id=...&token=...`) updates automatically.
- [ ] Mark an item **Sold Out** in `/admin` → customer cannot add or order it.
- [ ] Deactivate a table → its QR code stops accepting orders.

### 8. Client Handover Checklist
- Confirm the client's Google account is the **Owner** of the Firebase project.
- Hand over the live website URL, `/reception` URL, `/admin` URL, and staff credentials.
- Ask the client to change temporary passwords if desired.
- Provide printed or PDF table QR cards.
- Remove your personal `.env` and local `.firebaserc` copies if you no longer manage the client's site.
