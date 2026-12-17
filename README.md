# Lucky Heritage Co. — Backend REST API

Production-ready **Node.js + Express + TypeScript** backend REST API for **Lucky Heritage Co.** (Jaipuri Jewellery, Handcrafted Tote Bags & Artisanal Charms), architected using strict **MVVM / Clean Layered Architecture**.

---

## Architecture Overview (MVVM)

- **Models (`src/models/`)**: Mongoose schemas & TypeScript document interfaces (`User`, `Admin`, `Otp`, `Product`, `Order`, `Blog`, `Gallery`).
- **ViewModels (`src/viewmodels/`)**: Pure DTO transformers & response builders (`User.viewmodel`, `Admin.viewmodel`, `Product.viewmodel`, `OrderInvoice.viewmodel`) that sanitize sensitive fields and compute derived values.
- **Services (`src/services/`)**: Business logic, GST/billing calculation, Razorpay HMAC verification, Brevo email delivery, and Cloudinary media management.
- **Controllers & Routes (`src/controllers/`, `src/routes/`)**: Thin HTTP handlers, Zod validation middlewares, and separate Customer/Admin JWT guards.

---

## 1. Prerequisites

- **Node.js** v20+ (v22 recommended) & **npm** v10+
- **MongoDB Atlas** cluster (M0 free tier or higher)
- **Cloudinary** account (for images, 360° showcase videos, and user avatars)
- **Brevo** account (for transactional OTP and HTML Tax Invoice emails)
- **Razorpay** account (Test or Live API keys)

---

## 2. Installation & Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Create environment file from template
cp .env.example .env
```

Edit `.env` with your actual credentials (see service setup guides below).

```bash
# 3. Seed the primary Super-Admin account (separate `admins` collection)
npm run seed:admin

# 4. Run development server with hot-reload
npm run dev

# 5. Typecheck & production build
npm run typecheck
npm run build
npm start
```

---

## 3. External Service Setup Guides

### MongoDB Atlas
1. Create a cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with `readWrite` permissions.
3. Under **Network Access**, whitelist your IP (or `0.0.0.0/0` for development).
4. Click **Connect -> Drivers** and copy the `mongodb+srv://...` connection string into `MONGODB_URI` in `.env` (include the database name, e.g., `/lucky_heritage_db`).

### Cloudinary
1. Sign in to [Cloudinary](https://cloudinary.com/) and open the **Dashboard**.
2. Copy **Cloud Name**, **API Key**, and **API Secret** into `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
3. Media is automatically organized into:
   - `lucky-heritage/avatars/` (user profile photos, max 5MB)
   - `lucky-heritage/products/images/` (product photography, max 5MB)
   - `lucky-heritage/products/videos/` (360° jewellery/charm videos, max 50MB)
   - `lucky-heritage/editorial/` (blog & gallery assets, max 5MB)

### Brevo (Transactional Email)
1. Sign in to [Brevo](https://www.brevo.com/).
2. Go to **SMTP & API -> API Keys** and generate a new v3 API key (`xkeysib-...`).
3. Verify your sender email/domain under **Senders & IPs**.
4. Set `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, and `BREVO_SENDER_NAME` in `.env`.

### Razorpay
1. Open the [Razorpay Dashboard](https://dashboard.razorpay.com/) -> **Account & Settings -> API Keys**.
2. Generate Test/Live Key ID and Key Secret and set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.

---

## 4. API Endpoints Summary (`/api/v1`)

| Module | Base Path | Highlights |
| --- | --- | --- |
| **Customer Auth** | `/api/v1/auth/user` | `POST /send-otp` (rate-limited), `POST /verify-otp` |
| **Admin Auth** | `/api/v1/auth/admin` | `POST /login`, `GET /me` |
| **Customer Profile** | `/api/v1/users` | Profile CRUD, `/me/avatar`, `/me/addresses`, `/me/cart`, `/me/wishlist` |
| **Products (Public)** | `/api/v1/products` | Catalog filtering, `/featured`, `/:slug`, `/:slug/related` |
| **Orders & Billing** | `/api/v1/orders` | `/calculate-bill`, `/checkout`, `/verify-payment`, `/:orderId/send-invoice` |
| **Editorial (Public)** | `/api/v1/blogs`, `/api/v1/gallery` | Jaipur Journal & Lookbook |
| **Admin Panel** | `/api/v1/admin` | Dashboard stats, Product + Media CRUD, User status, Orders, Editorial CRUD |

---

## 5. Interactive OpenAPI 3.0 / Swagger UI Documentation

Once the server is running (`npm run dev`), open:

- **Swagger UI:** `http://localhost:5001/api-docs`
- **Raw OpenAPI 3.0.3 JSON (Postman / Insomnia import):** `http://localhost:5001/api-docs.json`

### Authenticating in Swagger UI
1. **Customer endpoints (`UserBearerAuth`)**:
   - Call `POST /api/v1/auth/user/send-otp` with your email, then `POST /api/v1/auth/user/verify-otp` with the 6-digit code.
   - Copy `data.token` from the response, click **Authorize** in Swagger UI, and paste it into `UserBearerAuth`.
2. **Admin endpoints (`AdminBearerAuth`)**:
   - Call `POST /api/v1/auth/admin/login` using your seeded admin credentials.
   - Copy `data.token` from the response, click **Authorize**, and paste it into `AdminBearerAuth`.
