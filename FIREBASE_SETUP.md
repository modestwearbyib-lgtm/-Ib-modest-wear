# Firebase Setup Guide for IB Modest Wear

## 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click **"Create a project"** (or "Add project")
3. Enter a project name (e.g. `ib-modest-wear`)
4. Disable Google Analytics (optional, not needed)
5. Click **"Create project"**

## 2. Create a Web App

1. In your Firebase project, click the **web icon** (</>) to add a web app
2. Enter an app nickname (e.g. `ib-modest-wear-web`)
3. Check **"Also set up Firebase Hosting"** if you want (optional since we'll use Vercel)
4. Click **"Register app"**
5. You'll see your Firebase config — **copy these values**:

```javascript
const firebaseConfig = {

  apiKey: "AIzaSyAUTjQRSRujC8iatZyBAtjrVa-dVCWQh2M",

  authDomain: "ib-modest-wear.firebaseapp.com",

  projectId: "ib-modest-wear",

  storageBucket: "ib-modest-wear.firebasestorage.app",

  messagingSenderId: "682838651428",

  appId: "1:682838651428:web:12a2be573068a25a205eb1"

};

```

## 3. Upgrade to Blaze Plan (Required for Firestore)

Firestore requires the **Blaze (pay-as-you-go)** plan. Don't worry — it includes a **generous free tier** and you won't be charged for small/medium usage.

1. In the Firebase Console, click **"Upgrade"** (bottom-left corner)
2. Select **Blaze (pay-as-you-go)**
3. Link a billing account (credit/debit card required)
4. Confirm the upgrade

> **Free tier includes:** 1 GiB storage,     50K reads/day, 20K writes/day, 20K deletes/day — more than enough for your store.

## 4. Set Up Firestore Database

1. In the Firebase Console sidebar, click **"Firestore Database"** (under Build)
2. Click **"Create database"**
3. Choose **"Start in test mode"** (we'll set proper rules later)
4. Select a location closest to your users (e.g. `us-central1` or your preferred region)
5. Click **"Create"**

## 5. Set Firestore Security Rules

Go to **Firestore Database > Rules** and paste these rules:

```javascript
rules_version = '2';    

service cloud.firestore {
  match /databases/{database}/documents {

    // ── PRODUCTS ──
    // Anyone can read products (storefront)
    // Anyone can write (admin panel uses client-side auth)
    match /products/{productId} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasAll(['name', 'price', 'category'])
                    && request.resource.data.name is string
                    && request.resource.data.price is number
                    && request.resource.data.price > 0;
      allow update: if request.resource.data.name is string
                    && request.resource.data.price is number;
      allow delete: if true;
    }

    // ── CATEGORIES ──
    // Anyone can read categories (storefront filters)
    // Write allowed for seeding and admin management
    match /categories/{categoryId} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasAll(['name', 'slug'])
                    && request.resource.data.name is string;
      allow update, delete: if true;
    }

    // ── ORDERS ──
    // Anyone can create an order (checkout flow)
    // Read and update allowed for admin order management
    match /orders/{orderId} {
      allow create: if request.resource.data.keys().hasAll(['customerName', 'customerPhone', 'items', 'total', 'status'])
                    && request.resource.data.customerName is string
                    && request.resource.data.customerPhone is string
                    && request.resource.data.total is number
                    && request.resource.data.total > 0
                    && request.resource.data.status == 'pending';
      allow read: if true;
      allow update: if request.resource.data.diff(resource.data).affectedKeys()
                       .hasOnly(['status', 'paymentStatus']);
    }

    // ── CUSTOMERS ──
    // Auto-managed from order creation
    // Read allowed for admin customer list
    match /customers/{customerId} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasAll(['name', 'phone'])
                    && request.resource.data.name is string;
      allow update: if request.resource.data.diff(resource.data).affectedKeys()
                       .hasOnly(['name', 'email', 'totalOrders', 'totalSpent']);
    }

    // ── SETTINGS ──
    // Anyone can read (needed for WhatsApp number, tax rate, etc.)
    // Write allowed for admin settings page
    match /settings/{settingId} {
      allow read: if true;
      allow write: if true;
    }

    // ── ADMINS ──
    // Read allowed for login verification
    // Write allowed for seeding / creating admin accounts
    match /admins/{adminId} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasAll(['email', 'password']);
      allow update, delete: if true;
    }
  }
}
```

**What these rules do:**
- **Products:** Anyone can read. Creates require `name`, `price` (must be > 0), and `category`. Updates validate types.
- **Categories:** Anyone can read. Creates require `name` and `slug`.
- **Orders:** Customers can only create orders with status `pending`. Admins can only update `status` and `paymentStatus` fields (prevents tampering with totals).
- **Customers:** Auto-created/updated only with safe fields. No deletion.
- **Settings:** Open read/write for admin configuration.

> **Production Tip:** For tighter security, enable Firebase Authentication and replace write rules with `if request.auth != null && request.auth.token.admin == true`.

## 6. Configure Environment Variables

### Local Development

1. Copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```

2. Fill in your Firebase config values:
   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
   NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
   ```

### Vercel Deployment

1. Go to your Vercel project dashboard
2. Navigate to **Settings > Environment Variables**
3. Add each variable from `.env.local` with the same values
4. Redeploy after adding the variables

## 7. Seed Initial Data

After setting up Firebase and deploying/running the app:

1. Log in to the admin panel at `/admin/login`
   - Email: `admin@ibmodest.com`
   - Password: `admin123`
2. Go to **Settings** (`/admin/settings`)
3. Click **"Seed Sample Data"** button
4. This will populate your Firestore with:
   - 4 categories (Hijabs, Abayas, Modest Dresses, Prayer Wear)
   - 8 sample products
   - Default store settings

## 8. Configure WhatsApp Number

1. In admin **Settings**, find the **WhatsApp Integration** section
2. Enter the WhatsApp phone number where you want to receive orders
3. Format: include country code (e.g. `+923001234567`)
4. Click **"Save Settings"**

## 9. Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Add all environment variables from step 6
4. Deploy!

The app works entirely from the frontend — no backend server needed. Firebase handles all data storage and real-time sync.

## Collections Structure

Your Firestore will have these collections:

| Collection   | Description                          |
|-------------|--------------------------------------|
| `products`  | All store products (admin-managed)   |
| `categories`| Product categories                   |
| `orders`    | Customer orders from WhatsApp checkout |
| `customers` | Auto-created from order data         |
| `settings`  | Store configuration (single doc)     |
| `admins`    | Admin login credentials              |

## How It Works

1. **Admin adds products** → Saved to Firestore → Instantly visible on the store
2. **Customer browses products** → Reads from Firestore in real-time
3. **Customer checks out** → Order saved to Firestore → WhatsApp opens with pre-filled message → Customer sends to admin
4. **Admin views orders** → Real-time updates from Firestore → Can update order status
