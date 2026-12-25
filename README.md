# SHOPNEST — Dynamic E-Commerce Website for Products and Restaurants

## 1. Project Introduction
**SHOPNEST** is a full-stack dynamic e-commerce web application built for both **retail products** and **partner restaurant food ordering** in a single unified marketplace. Customers can browse categorized products, explore restaurants and their menus, manage a unified shopping cart and wishlist, place **Cash on Delivery / Payment on Delivery** orders, and track order statuses. Administrators have a dedicated role-protected dashboard for full CRUD management of products, restaurants, food menus, orders, and users.

---

## 2. Problem Statement
Traditional e-commerce platforms separate retail shopping and restaurant food delivery into disconnected applications, forcing users to manage multiple accounts, carts, and order histories. **SHOPNEST** solves this by unifying retail product commerce and restaurant food ordering under one clean, responsive platform backed by a relational MySQL database.

---

## 3. Project Objectives
- Build a commercial-grade, responsive React.js storefront with a cohesive Navy Blue (`#142B45`), Orange (`#F47B38`), and White (`#FFFFFF`) design system.
- Implement a modular Django + Django REST Framework backend with JWT authentication and role-based access control.
- Persist all application data (users, categories, products, restaurants, food items, carts, wishlists, and orders) in **MySQL**.
- Ensure safe order placement using database transactions (`transaction.atomic()`) and backend-calculated pricing and stock deduction.
- Provide a dedicated Admin Dashboard for complete inventory, restaurant, menu, order, and user management.

---

## 4. Features

### Customer Features
- **Homepage**: Sticky responsive navbar with live cart count, hero banner, product categories, featured products, popular restaurants, special offers, and footer.
- **Authentication**: Registration (with password confirmation and email uniqueness validation), Login, Password visibility toggle, JWT session persistence, and Logout.
- **Products Module**: Dynamic product listing from MySQL, search by name/keyword, filter by category and price range, sort (Newest, Price Low→High, Price High→Low, Top Rated), and detailed product view with stock & quantity selector.
- **Restaurants & Food Menu Module**: Dynamic restaurant directory, search, cuisine and rating filters, restaurant details, and interactive food menu with category filters (`Starters`, `Main Course`, `Fast Food`, `Pizza`, `Burger`, `Desserts`, `Beverages`) and dish detail modal.
- **Unified Shopping Cart**: Supports both retail products and restaurant food items with item-type badges, quantity increment/decrement, stock validation, item removal, and clear cart.
- **Wishlist**: Save favorite products, prevent duplicates, remove items, and move items directly to cart.
- **Checkout & Orders**: Delivery address form, **Cash on Delivery / Payment on Delivery** (no online payment gateway), backend total calculation, unique Order ID generation (`ORD-YYYYMMDD-XXXXXX`), order confirmation page, My Orders history, and Order Details page.
- **User Profile**: Edit name, phone, and saved delivery address, change password, and view recent orders.

### Admin Features
- **Admin Portal (`/admin/login`, `/admin`)**: Restricted to Django staff/superuser accounts.
- **Dashboard Overview**: Real-time statistics (Total Users, Products, Restaurants, Food Items, Orders, Revenue) and order status breakdown chart.
- **Product Management**: Add, edit, delete products, upload images or set URLs, manage stock, and create product categories.
- **Restaurant Management**: Add, edit, delete restaurants, upload images, update cuisine, location, and ratings.
- **Food Menu Management**: Add, edit, delete dishes per restaurant and food category, and toggle availability.
- **Order Management**: Search orders by Order ID or customer, inspect items, and update order status (`Pending`, `Confirmed`, `Processing`, `Out for Delivery`, `Delivered`, `Cancelled`).
- **User Management**: View registered users, search, inspect user order history, and activate/deactivate accounts.

---

## 5. Technology Stack
- **Frontend**: React.js (Vite), HTML5, CSS3, JavaScript, Axios, React Router DOM, Lucide React Icons
- **Backend**: Python 3.12, Django 4.2 LTS, Django REST Framework, SimpleJWT, Django CORS Headers, Pillow
- **Database**: MySQL (XAMPP MariaDB 10.4+ / MySQL 8+)

---

## 6. System Architecture
```text
Dynamic-Ecommerce-Website/
├── backend/
│   ├── shopnest_backend/       # Django settings, URLs, WSGI, image utils
│   ├── accounts/               # Custom User, UserAddress, Auth & Admin User APIs
│   ├── products/               # ProductCategory, Product, seed_data command
│   ├── restaurants/            # Restaurant, FoodCategory, FoodItem APIs
│   ├── cart/                   # Cart, CartItem (products + food) APIs
│   ├── wishlist/               # Wishlist APIs
│   ├── orders/                 # Order, OrderItem, Checkout & Admin Dashboard APIs
│   ├── .env / .env.example     # Environment configuration
│   ├── requirements.txt        # Python dependencies
│   └── manage.py
└── frontend/
    ├── src/
    │   ├── components/         # Navbar, Footer, Cards, SearchBar, AdminSidebar, etc.
    │   ├── context/            # AuthContext, CartContext, NotificationContext
    │   ├── layouts/            # CustomerLayout, AdminLayout
    │   ├── pages/              # Customer & Admin pages
    │   ├── services/           # Axios API client & helpers
    │   ├── styles/             # Global theme.css
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env
    ├── package.json
    └── index.html
```

---

## 7. Database Design (MySQL: `shopnest_db`)
1. `users` (`accounts.User`) — Email-based login, `full_name`, `phone`, `saved_address`, `city`, `postal_code`, `is_staff`, `is_superuser`
2. `user_addresses` (`accounts.UserAddress`) — Saved customer addresses
3. `product_categories` (`products.ProductCategory`) — Category name, slug, icon, image
4. `products` (`products.Product`) — FK to `ProductCategory`, price, stock, rating, image, `is_featured`, `is_active`
5. `restaurants` (`restaurants.Restaurant`) — Name, slug, cuisine_type, location, rating, delivery_time, image, `is_popular`
6. `food_categories` (`restaurants.FoodCategory`) — Starters, Main Course, Fast Food, Pizza, Burger, Desserts, Beverages
7. `food_items` (`restaurants.FoodItem`) — FK to `Restaurant` and `FoodCategory`, price, `is_available`, `is_veg`, image
8. `carts` (`cart.Cart`) — 1-to-1 with `User`
9. `cart_items` (`cart.CartItem`) — `item_type` (`product` | `food`), FK to `Product` or `FoodItem`, quantity
10. `wishlists` (`wishlist.Wishlist`) — Unique `(user, product)`
11. `orders` (`orders.Order`) — Unique `order_id`, customer delivery snapshot, `payment_method`, `subtotal`, `delivery_charge`, `total_amount`, `status`
12. `order_items` (`orders.OrderItem`) — Snapshot of ordered product or food item

---

## 8. Setup & Execution Instructions

### Step 1: MySQL Configuration
1. Start your MySQL server (e.g., XAMPP MySQL on port `3306`).
2. Create the database:
   ```sql
   CREATE DATABASE IF NOT EXISTS shopnest_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. Configure `backend/.env` (see `backend/.env.example`):
   ```env
   DB_NAME=shopnest_db
   DB_USER=root
   DB_PASSWORD=
   DB_HOST=127.0.0.1
   DB_PORT=3306
   ```

### Step 2: Backend Setup (Django)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python manage.py makemigrations
python manage.py migrate
python manage.py seed_data
python manage.py runserver 127.0.0.1:8000
```

### Step 3: Frontend Setup (React)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://127.0.0.1:5173/` in your browser.

---

## 9. Demo Credentials (Created by `seed_data`)
- **Customer Account**: `customer@shopnest.com` / `Customer@123`
- **Admin Account**: `admin@shopnest.com` / `Admin@123` (Login via `/admin/login`)

To create another admin manually:
```powershell
python manage.py createsuperuser
```

---

## 10. Key REST API Endpoints
- **Auth**: `POST /api/auth/register/`, `POST /api/auth/login/`, `POST /api/auth/admin-login/`, `POST /api/auth/logout/`, `GET/PATCH /api/auth/profile/`, `POST /api/auth/change-password/`
- **Products**: `GET/POST /api/products/`, `GET/PATCH/DELETE /api/products/<id>/`, `GET/POST /api/product-categories/`
- **Restaurants & Menu**: `GET/POST /api/restaurants/`, `GET /api/restaurants/<id>/menu/`, `GET/POST /api/food-categories/`, `GET/POST /api/food-items/`
- **Cart**: `GET /api/cart/`, `POST /api/cart/add/`, `PATCH/DELETE /api/cart/items/<id>/`, `DELETE /api/cart/clear/`
- **Wishlist**: `GET /api/wishlist/`, `POST /api/wishlist/add/`, `DELETE /api/wishlist/remove/<product_id>/`, `POST /api/wishlist/move-to-cart/<product_id>/`
- **Orders**: `POST /api/orders/place/`, `GET /api/orders/my-orders/`, `GET /api/orders/<order_id>/`
- **Admin**: `GET /api/admin/dashboard/`, `GET /api/admin/orders/`, `PATCH /api/admin/orders/<id>/status/`, `GET/PATCH /api/admin/users/`, `GET /api/admin/users/<id>/orders/`

---

## 11. Testing Instructions
1. Ensure MySQL, Django (`127.0.0.1:8000`), and React (`127.0.0.1:5173`) are running.
2. Test customer registration, login, product search/filters, restaurant menu browsing, adding both products and food items to the cart, wishlist actions, and Cash on Delivery checkout.
3. Verify the generated `ORD-...` ID appears in **My Orders** and that product stock is decremented in MySQL.
4. Log in at `/admin/login` with `admin@shopnest.com` / `Admin@123` and test Product, Restaurant, Food Item, Order Status, and User management.
