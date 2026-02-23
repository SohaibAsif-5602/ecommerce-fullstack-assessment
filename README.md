# ShopLite — Full-Stack E-Commerce Assessment

A clean, minimal e-commerce application built as a full-stack assessment project.

## Tech Stack

| Layer      | Technology                                        |
| ---------- | ------------------------------------------------- |
| Backend    | PHP 8.2 · Laravel 11 · MySQL                      |
| Frontend   | React 18 · React Router 6 · Vite · Axios          |
| Styling    | Plain CSS custom properties (no framework)        |
| Delivery   | SPA served by Laravel (single Blade shell + Vite) |

---

## Project Overview

The application exposes a versioned REST API (`/api/v1/...`) consumed by a React SPA that is served from the same Laravel process.

### Features

**Backend**
- `GET  /api/v1/products` – paginated product list with optional `search` and `category` query params
- `GET  /api/v1/products/{id}` – single product detail
- `POST /api/v1/orders` – place an order (validates stock, stores order + line-items in a DB transaction, decrements stock)
- `GET  /api/v1/orders/{id}` – retrieve order with full item/product data
- Laravel Form Request validation with descriptive error messages
- API Resources for consistent JSON shape
- Proper HTTP status codes (200, 201, 404, 422, 500)

**Frontend**
- Product listing with real-time search and category filter
- Product detail page
- Cart managed entirely in React context (state-based, no persistence)
- Checkout form with client-side and server-side validation
- Order confirmation page with full order summary
- Loading spinners and error states throughout

---

## Getting Started

### Prerequisites

- PHP ≥ 8.2
- Composer
- Node.js ≥ 18 · npm
- MySQL ≥ 8.0

### 1 — Clone & install dependencies

```bash
git clone <your-repo-url>
cd Assessment

# PHP dependencies
composer install

# JS dependencies
npm install
```

### 2 — Environment

```bash
cp .env.example .env
php artisan key:generate
```

Edit `.env` and set your database credentials:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ecommerce_assessment
DB_USERNAME=root
DB_PASSWORD=your_password
```

### 3 — Database

```bash
# Create the database in MySQL first, then:
php artisan migrate

# (Optional) Seed with 8 sample products
php artisan db:seed
```

### 4 — Run

Open **two terminals**:

```bash
# Terminal 1 – Laravel dev server
php artisan serve
# → http://localhost:8000

# Terminal 2 – Vite (hot-reload)
npm run dev
```

Visit `http://localhost:8000` in your browser.

### Production build

```bash
npm run build
php artisan serve
```

---

## API Reference

All endpoints return JSON. Error responses follow the shape:

```json
{ "message": "...", "errors": { "field": ["..."] } }
```

### Products

| Method | Endpoint                   | Query Params            | Description          |
| ------ | -------------------------- | ----------------------- | -------------------- |
| GET    | `/api/v1/products`         | `page`, `search`, `category` | List products (12/page) |
| GET    | `/api/v1/products/{id}`    | —                       | Single product       |

**Product shape**

```json
{
  "id": 1,
  "name": "Wireless Headphones",
  "description": "...",
  "price": 149.99,
  "stock": 25,
  "image_url": "https://...",
  "category": "Electronics",
  "created_at": "2024-01-01T00:00:00.000000Z"
}
```

### Orders

| Method | Endpoint               | Description           |
| ------ | ---------------------- | --------------------- |
| POST   | `/api/v1/orders`       | Create order          |
| GET    | `/api/v1/orders/{id}`  | Retrieve order        |

**POST `/api/v1/orders` request body**

```json
{
  "customer_name":    "Jane Doe",
  "customer_email":   "jane@example.com",
  "customer_phone":   "+1 555 000 0000",
  "shipping_address": "123 Main St, Springfield",
  "notes":            "Leave at door",
  "items": [
    { "product_id": 1, "quantity": 2 },
    { "product_id": 3, "quantity": 1 }
  ]
}
```

The server:

1. Validates all fields via `StoreOrderRequest`
2. Checks stock availability for each item
3. Wraps everything in a DB transaction — creates the `Order`, creates `OrderItem` rows, decrements product stock
4. Returns HTTP 201 with the full order (including items and products)

---

## Database Schema

```
products
  id, name, description, price, stock, image_url, category, timestamps

orders
  id, customer_name, customer_email, customer_phone,
  shipping_address, total_amount, status (enum), notes, timestamps

order_items
  id, order_id (FK), product_id (FK),
  quantity, unit_price (snapshot), subtotal, timestamps
```

> `unit_price` is stored as a snapshot so historical orders are not affected by future price changes.

---

## Environment Variables

| Variable        | Default                | Description                         |
| --------------- | ---------------------- | ----------------------------------- |
| `APP_KEY`       | (generated)            | Laravel application encryption key  |
| `APP_URL`       | `http://localhost:8000`| Base URL                            |
| `DB_CONNECTION` | `mysql`                | Database driver                     |
| `DB_HOST`       | `127.0.0.1`            | Database host                       |
| `DB_PORT`       | `3306`                 | Database port                       |
| `DB_DATABASE`   | `ecommerce_assessment` | Database name                       |
| `DB_USERNAME`   | `root`                 | Database user                       |
| `DB_PASSWORD`   | *(empty)*              | Database password                   |

---

## Assumptions Made

1. **No authentication** — the API is public. A real system would protect order creation and retrieval behind auth.
2. **No payment gateway** — orders move to `pending` status immediately with no payment flow.
3. **Cart is ephemeral** — cart state lives in React context and is cleared on page refresh. Persistence (localStorage / backend) is outside scope.
4. **Stock is decremented on order creation** — there is no "reservation" step. A real system might use a reservation + payment confirmation flow.
5. **Images are hosted externally** — `image_url` points to Unsplash CDN URLs in the seed data. A real system would use `storage/` with proper file uploads.
6. **Single currency (USD)** — no multi-currency support.
7. **Categories are a free-form string** — a real system would have a separate `categories` table.

---

## Project Structure

```
Assessment/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── ProductController.php
│   │   │   └── OrderController.php
│   │   ├── Requests/
│   │   │   └── StoreOrderRequest.php
│   │   └── Resources/
│   │       ├── ProductResource.php
│   │       ├── OrderResource.php
│   │       └── OrderItemResource.php
│   ├── Models/
│   │   ├── Product.php
│   │   ├── Order.php
│   │   └── OrderItem.php
│   └── Providers/
│       └── AppServiceProvider.php
├── bootstrap/
│   ├── app.php                  ← Laravel 11 application bootstrap
│   └── providers.php
├── config/
│   ├── app.php
│   ├── cors.php
│   └── database.php
├── database/
│   ├── migrations/
│   │   ├── ..._create_products_table.php
│   │   ├── ..._create_orders_table.php
│   │   └── ..._create_order_items_table.php
│   └── seeders/
│       ├── DatabaseSeeder.php
│       └── ProductSeeder.php
├── public/
│   └── index.php
├── resources/
│   ├── css/
│   │   └── app.css
│   ├── js/
│   │   ├── api/
│   │   │   └── index.js          ← Axios API client
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   └── ErrorMessage.jsx
│   │   ├── context/
│   │   │   └── CartContext.jsx   ← useReducer-based cart state
│   │   ├── pages/
│   │   │   ├── HomePage.jsx      ← Product listing + search/filter
│   │   │   ├── ProductPage.jsx   ← Product detail
│   │   │   ├── CartPage.jsx      ← Cart + checkout form
│   │   │   └── OrderConfirmationPage.jsx
│   │   └── app.jsx               ← React entry point + router
│   └── views/
│       └── app.blade.php         ← SPA shell
├── routes/
│   ├── api.php
│   ├── web.php
│   └── console.php
├── .env.example
├── composer.json
├── package.json
├── vite.config.js
└── README.md
```
