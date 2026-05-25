# G59 Merch — Full-Stack E-Commerce & Merchant Dashboard System

A full-stack, multi-application e-commerce ecosystem designed for streetwear brands. The project features a minimalist, high-aesthetic customer storefront, a data-rich administration dashboard for store owners, and a secure PHP REST API backend integrated with the PayMongo payment gateway.

---

## System Architecture Overview

The project is structured into three main decoupled components:

```mermaid
graph TD
    subgraph Frontend Applications
        A[Shop Storefront] -->|HTTP Requests| C[PHP REST API]
        B[Admin Dashboard] -->|HTTP Requests| C
    end
    subgraph Backend Services
        C -->|PDO Connections| D[(MySQL Database)]
        C -->|Guzzle Client| E[PayMongo Gateway]
        C -->|PHPMailer| F[SMTP Email Service]
    end
```

1. **`shop/` (Customer Storefront)**: A fast, responsive, and aesthetically premium React + TypeScript + Vite frontend. It features deep styling (minimalist dark theme) tailored for modern clothing brands, category filtering, a persistent checkout cart, and order tracking.
2. **`client/` (Admin Dashboard)**: A React + TypeScript + Vite web app tailored for the store merchant. It offers sales analytics charts (using Recharts), product inventory control (CRUD), and order lifecycle management.
3. **`server/` (Backend REST API)**: A robust PHP 8.2 backend service handling CORS, user authentication, inventory tracking, order dispatching, automatic email notification templates, and checkout session integrations with **PayMongo**.

---

## Key Features

### 1. Customer Storefront (`/shop`)
* **Responsive Visuals**: Dark-themed, modern layout tailored for apparel and merchandising.
* **Product Catalog**: Paginated lists with real-time text search, price filters, and category navigation.
* **Product Details**: Size/color variant selections, automatic price adjustments based on selected variants, and dynamic stock checks.
* **Shopping Cart**: Fully stateful client-side cart handling item updates, size changes, and local persistence.
* **Checkout Flow**: Validated checkout pages collecting shipping/billing addresses, leading to external PayMongo gateways for GCash, Maya, and Card payments.
* **Order Tracking**: Customer interface to check real-time processing and delivery status using order numbers.

### 2. Admin Portal (`/client`)
* **Analytics Dashboard**: Overview of key business metrics: total revenue, completed orders, stock alerts, and sales distribution charts.
* **Product Management**: Create, Read, Update, and Delete (CRUD) interface for products, categories, and variants.
* **Order Fulfilment**: Track and update pending/processing/shipped/delivered orders.
* **Security & Authentication**: Password-protected login with persistent state management and authorization checks.

### 3. PHP API Engine (`/server`)
* **PayMongo Integration**: Initiates secure checkout sessions via HTTP requests and processes order hooks asynchronously.
* **Secure Auth**: BCrypt password hashing logic for user credentials.
* **Structured API Responses**: Unified JSON formats for consistent front-end consumption.
* **Robust Error Logging**: Writes server exceptions and payment events into standalone log files (`payment.log`).

---

## Tech Stack & Dependencies

### Frontends (`shop/` & `client/`)
* **Framework**: React 19 & Vite 6
* **Languages**: TypeScript, HTML5, CSS3
* **Routing**: React Router DOM (v7)
* **Styling**: Tailwind CSS (v4)
* **Charts**: Recharts (Dashboard analytics)
* **Notifications**: Sonner (Toast alerts)
* **Icons**: Lucide React

### Backend (`server/`)
* **Runtime**: PHP 8.2+
* **Database Driver**: PDO (MySQL)
* **Composer Packages**:
  * `vlucas/phpdotenv` (Environment configurations)
  * `guzzlehttp/guzzle` (HTTP client for payment endpoints)
  * `phpmailer/phpmailer` (Email dispatch system)
  * `paymongo/paymongo-php` (PayMongo SDK)

---

## Database Schema

The relational database is named `g59_ordering_system`. Below is the table layout showing relationships and types:

### Table: `users`
Stores credentials for the admin dashboard merchants.
| Column | Type | Null | Key | Default | Extra |
| --- | --- | --- | --- | --- | --- |
| `user_id` | int(11) | NO | PRI | NULL | auto_increment |
| `name` | varchar(100) | NO |  | NULL |  |
| `email` | varchar(150) | NO | UNI | NULL |  |
| `password` | varchar(255) | NO |  | NULL | |
| `created_at` | timestamp | NO |  | current_timestamp() |  |
| `updated_at` | timestamp | NO |  | current_timestamp() | on update current_timestamp() |

### Table: `products`
Holds merchandise data.
| Column | Type | Null | Key | Default | Extra |
| --- | --- | --- | --- | --- | --- |
| `product_id` | int(11) | NO | PRI | NULL | auto_increment |
| `name` | varchar(255) | NO |  | NULL |  |
| `description` | text | YES |  | NULL |  |
| `price` | decimal(10,2) | NO |  | NULL |  |
| `category_id` | int(11) | YES |  | NULL |  |
| `image_url` | varchar(255) | YES |  | NULL |  |
| `stock` | int(11) | YES |  | 0 |  |
| `created_at` | timestamp | NO |  | current_timestamp() |  |
| `updated_at` | timestamp | NO |  | current_timestamp() | on update current_timestamp() |

### Table: `product_variants`
Manages product sizes, colors, and stock configurations.
| Column | Type | Null | Key | Default | Extra |
| --- | --- | --- | --- | --- | --- |
| `id` | int(11) | NO | PRI | NULL | auto_increment |
| `product_id` | int(11) | YES | MUL | NULL | Foreign Key |
| `size` | varchar(50) | YES |  | NULL |  |
| `color` | varchar(50) | YES |  | NULL |  |
| `stock` | int(11) | YES |  | 0 |  |
| `price_adjustment` | decimal(10,2) | YES |  | 0.00 |  |

### Table: `categories`
Groups products into collections (e.g. Tee, Hoodie, Jacket).
| Column | Type | Null | Key | Default | Extra |
| --- | --- | --- | --- | --- | --- |
| `id` | int(11) | NO | PRI | NULL | auto_increment |
| `name` | varchar(100) | NO |  | NULL |  |
| `description` | text | YES |  | NULL |  |
| `created_at` | timestamp | NO |  | current_timestamp() |  |
| `updated_at` | timestamp | NO |  | current_timestamp() | on update current_timestamp() |

### Table: `orders`
Logs general orders placed by storefront users.
| Column | Type | Null | Key | Default | Extra |
| --- | --- | --- | --- | --- | --- |
| `id` | int(11) | NO | PRI | NULL | auto_increment |
| `payment_id` | varchar(255) | YES | UNI | NULL |  |
| `order_number` | varchar(50) | YES | UNI | NULL | Unique code |
| `customer_name` | varchar(255) | YES |  | NULL |  |
| `customer_email` | varchar(255) | YES |  | NULL |  |
| `customer_phone` | varchar(50) | YES |  | NULL |  |
| `total_amount` | decimal(10,2) | NO |  | NULL |  |
| `status` | enum(...) | YES |  | pending | pending/processing/shipped/delivered/cancelled |
| `payment_status`| enum(...) | YES |  | pending | pending/paid/failed/refunded |
| `shipping_address`| text | YES |  | NULL |  |
| `billing_address`| text | YES |  | NULL |  |
| `created_at` | timestamp | NO |  | current_timestamp() |  |

### Table: `order_items`
Lists individual products within a specific order.
| Column | Type | Null | Key | Default | Extra |
| --- | --- | --- | --- | --- | --- |
| `id` | int(11) | NO | PRI | NULL | auto_increment |
| `order_id` | int(11) | YES | MUL | NULL | Foreign Key |
| `product_id` | int(11) | YES | MUL | NULL | Foreign Key |
| `variant_id` | int(11) | YES | MUL | NULL | Foreign Key |
| `quantity` | int(11) | NO |  | NULL |  |
| `price` | decimal(10,2) | NO |  | NULL |  |

### Table: `sales`
Aggregates daily and cumulative sales for reporting.
| Column | Type | Null | Key | Default | Extra |
| --- | --- | --- | --- | --- | --- |
| `id` | int(11) | NO | PRI | NULL | auto_increment |
| `order_id` | int(11) | NO | MUL | NULL |  |
| `product_id` | int(11) | NO |  | NULL |  |
| `variant_id` | int(11) | YES |  | NULL |  |
| `quantity` | int(11) | NO |  | NULL |  |
| `total_price` | decimal(10,2) | NO |  | NULL |  |
| `created_at` | datetime | YES |  | current_timestamp() |  |

---

## Project Structure

```
G59/
├── client/                 # React + Vite Admin Dashboard
│   ├── src/
│   │   ├── components/     # Reusable UI elements (cards, loaders)
│   │   ├── hooks/          # useAuth hooks and state providers
│   │   ├── layouts/        # Dashboard layout configurations
│   │   ├── pages/          # Dashboard, Orders, Products, Sales pages
│   │   └── App.tsx         # Admin client routing
│   ├── package.json
│   └── vite.config.ts
├── shop/                   # React + Vite Customer Storefront
│   ├── src/
│   │   ├── components/     # Layout, navbar, footer, and checkout components
│   │   ├── contexts/       # Shopping Cart and Store Auth providers
│   │   ├── pages/          # Catalog, details, checkout page, tracking
│   │   └── App.tsx         # Customer shop routing
│   ├── package.json
│   └── vite.config.ts
├── server/                 # PHP Backend REST API
│   ├── api/
│   │   ├── auth/           # login.php, register.php
│   │   ├── categories/     # categories.php endpoints
│   │   ├── emails/         # SMTP email dispatcher scripts
│   │   ├── orders/         # order generation and updates
│   │   ├── payment/        # PayMongo checkout session & webhooks
│   │   ├── products/       # inventory endpoints
│   │   └── sales/          # sales reporting endpoints
│   ├── config/
│   │   ├── cors.php        # Allowed origin configurations
│   │   └── database.php    # PDO connection wrapper
│   ├── composer.json
│   └── .env.example
└── uploads/                # Directory for dynamic product images
```

---

## Development & Local Setup Guide

### Prerequisites
* **Local Web Server**: XAMPP, WAMP, Laragon, or local PHP runtime + MySQL server.
* **Package Managers**: Node.js (v18+) and Composer.

### 1. Database Configuration
1. Open your local MySQL database manager (e.g. PHPMyAdmin).
2. Create a database named `g59_ordering_system`.
3. Set up the schema tables matching the layouts described in the [Database Schema](#-database-schema) section.
4. Update the connection credentials in [`server/config/database.php`](file:///C:/xampp/htdocs/G59/server/config/database.php) if you use custom MySQL accounts:
   ```php
   private $host = "localhost";
   private $db_name = "g59_ordering_system";
   private $username = "your_username";
   private $password = "your_password";
   ```

### 2. Backend Environment Setup (`server`)
1. Navigate to `/server`.
2. Install Composer dependencies:
   ```bash
   composer install
   ```
3. Create a `.env` file from the `.env.example` template:
   ```properties
   PAYMONGO_SECRET_KEY=your_paymongo_secret_key
   # Email configurations (for order notifications)
   SMTP_HOST=smtp.mailtrap.io
   SMTP_PORT=2525
   SMTP_USER=your_smtp_user
   SMTP_PASS=your_smtp_password
   ```

### 3. Running Frontends Locally

#### Admin Dashboard (`client`)
1. Navigate to `/client`:
   ```bash
   cd client
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Boot the development server:
   ```bash
   npm run dev
   ```
   *The application will boot at `http://localhost:5173`.*

#### Customer Storefront (`shop`)
1. Navigate to `/shop`:
   ```bash
   cd ../shop
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Boot the development server:
   ```bash
   npm run dev
   ```
   *The application will boot at `http://localhost:5174` (or other free port).*

---

## Security Best Practices Implemented

* **Password Security**: Credentials stored in the database are hashed with **BCRYPT** using PHP's native `password_hash()`. No plaintext passwords are used in production.
* **SQL Injection Prevention**: All queries to the MySQL database go through PHP **PDO Prepared Statements**, parameterizing fields to prevent SQL-injection vectors.
* **CORS Policy Isolation**: Cross-Origin Resource Sharing is controlled inside [`server/config/cors.php`](file:///C:/xampp/htdocs/G59/server/config/cors.php), restricting resource fetching to recognized ports (`localhost:5173`, `localhost:5174`).
* **Environment Protection**: Sensitive settings like the PayMongo secret key and SMTP configurations are loaded via Dotenv and kept outside the source repository.

---

## 📄 License

Copyright © 2024 - 2026. All Rights Reserved.

This repository and its contents are proprietary and confidential. Unauthorized copying, distribution, modification, or commercial use of this codebase, via any medium, is strictly prohibited. 

Hiring managers and prospective employers are permitted to view the source code, clone the repository locally for the sole purpose of code review or personal evaluation, and run the development servers locally.
