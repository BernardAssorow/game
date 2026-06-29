# 🎓 CampusMarket NextJS Platform (Production-Ready)

A complete, production-ready, fully dynamic Campus Marketplace Platform web application built using **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, and **Prisma ORM with PostgreSQL**. The application features credentialed authentication with route-guard middlewares, direct messaging chatrooms, an escrow wallet ledger, seller verifications, and admin dashboards.

---

## 🛠️ Tech Stack & Requirements

* **Frontend:** Next.js 14 App Router, TypeScript, Tailwind CSS, Lucide Icons
* **Database:** Prisma ORM, PostgreSQL (e.g. Neon, Supabase, or AWS RDS)
* **Auth:** NextAuth.js (Credentials Provider with JWT sessions & role protection)
* **API:** Next.js REST API routes under `/app/api`
* **File Uploads:** Cloudinary integration configuration

---

## ⚡ Setup & Installation

Follow these steps to run the application locally or deploy it to production.

### 1. Clone & Install Dependencies
First, navigate into the project directory and install the packages:
```bash
npm install
```

### 2. Configure Environment Variables
Copy the `.env.example` file and name it `.env`:
```bash
cp .env.example .env
```
Fill in the values in `.env`:
* `DATABASE_URL`: Your connection string for PostgreSQL.
* `NEXTAUTH_SECRET`: A secure random string (generate with `openssl rand -base64 32`).
* `NEXTAUTH_URL`: Set to `http://localhost:3000` for local testing.
* `CLOUDINARY_URL`: Your Cloudinary connection URL (if uploading listing images).

### 3. Migrate the Database
Initialize your PostgreSQL database tables using Prisma:
```bash
npx prisma migrate dev --name init
```

### 4. Seed the Database
Populate the database with demo users, 5 product listings, 3 service offerings, and 3 need requests:
```bash
npx prisma db seed
```

### 5. Run the Development Server
Start the local environment:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Demo Login Accounts

All accounts below have the password **`password123`**:

1. 🧑‍💻 **Alex Mercer (Buyer):** `alex@university.edu` — Starts with \$500.00 wallet balance.
2. 👩‍💼 **Sarah Jenkins (Seller):** `sarah@university.edu` — Starts with verified status, sells physical goods.
3. 🛠️ **John Doe (Service Provider):** `john@university.edu` — Starts with verified status, offers student tutoring/laundry services.
4. 👑 **Emma Watson (Admin):** `emma@university.edu` — Root access. Approves verifications, moderates items, and releases/refunds escrows.

---

## 🛡️ Escrow Workflow & State Machine

The transaction system functions similarly to major marketplace escrow mechanisms:
1. **Purchase Lock:** A buyer purchases an item. The total price is deducted from their wallet balance and locked in the platform's database.
2. **Coordinating Delivery:** A private chat room automatically opens. The seller receives a notification in their storefront manager to drop off the item at the **Campus Library Lobby counter**.
3. **Counter Drop-off:** The seller delivers the physical product or executes the service and clicks **"Mark Delivered"**. The order updates to `DELIVERED`.
4. **Buyer Release:** The buyer collects the item, inspects it, and clicks **"Confirm Collection"** on their order history page. This releases the original listing price directly into the seller's withdrawable wallet balance (while the 10% platform fee goes to platform revenue).
5. **Disputes:** If a dispute arises, administrator accounts can force release the payout to the seller or force refund the buyer.

---

## 🚀 Deployment to Vercel

The application is fully optimized for Vercel deployment with zero extra configuration.

1. **Connect Repository:** Push your code to GitHub/GitLab and import it into Vercel.
2. **Set Environment Variables:** In the Vercel project settings, set `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, and `CLOUDINARY_URL`.
3. **Build Script:** Vercel automatically runs the `vercel-build` script configured in `package.json`:
   ```bash
   prisma generate && prisma migrate deploy && next build
   ```
   This ensures database migrations are executed and the Prisma client is generated before the Next.js static asset build phase begins.
