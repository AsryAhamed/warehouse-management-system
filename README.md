# 🏭 Warehouse Management System (WMS)

A production-ready, full-stack **Warehouse Management System** built with **React + TypeScript + Supabase**. Features role-based access control, real-time inventory tracking, purchase orders, stock movement history, and analytics dashboards.

![WMS Dashboard](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![React](https://img.shields.io/badge/React-18-61DAFB)
![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [User Roles](#-user-roles)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Supabase Setup](#-supabase-setup)
- [Environment Variables](#-environment-variables)
- [Pages & Modules](#-pages--modules)
- [Database Schema](#-database-schema)
- [Scripts](#-scripts)

---

## ✨ Features

- 🔐 **Authentication** — Supabase Auth with protected routes
- 👥 **Role-Based Access** — Admin, Manager, Staff permissions
- 📦 **Product Management** — Full CRUD with SKU, categories, suppliers
- 🏷️ **Category Management** — Organize products into categories
- 🚚 **Supplier Management** — Supplier directory with product linking
- 📊 **Inventory Tracking** — Real-time stock levels with low-stock alerts
- 🔄 **Stock Transactions** — Stock In / Stock Out / Adjustments with full audit log
- 🛒 **Purchase Orders** — Create POs, receive stock, auto-update inventory
- 📈 **Dashboard Analytics** — Charts, KPIs, recent activity
- ⚠️ **Low Stock Alerts** — Automatic warnings in navbar and dashboard
- 📑 **Reports** — Inventory, movements, categories, export to CSV
- 👤 **User Profile** — View and update account details

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS |
| Routing | React Router v6 |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Backend | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Icons | Lucide React |
| Date Utils | date-fns |

---

## 👥 User Roles

| Feature | Admin | Manager | Staff |
|---|:---:|:---:|:---:|
| View products / stock | ✅ | ✅ | ✅ |
| Add / edit / delete products | ✅ | ✅ | ❌ |
| Manage categories | ✅ | ✅ | ❌ |
| Manage suppliers | ✅ | ✅ | ❌ |
| Record stock transactions | ✅ | ✅ | ✅ |
| Create purchase orders | ✅ | ✅ | ❌ |
| Receive purchase orders | ✅ | ✅ | ❌ |
| View reports | ✅ | ✅ | ✅ |
| Manage user roles | ✅ | ❌ | ❌ |

---

## 📁 Project Structure

```
warehouse-management-system/
├── public/
├── src/
│   ├── components/
│   │   ├── ui/                  # Reusable UI components
│   │   │   ├── Badge.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── DataTable.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── FilterBar.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Pagination.tsx
│   │   │   ├── SearchBar.tsx
│   │   │   └── Toast.tsx
│   │   ├── layout/              # App layout
│   │   │   ├── MainLayout.tsx
│   │   │   ├── Navbar.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── dashboard/           # Dashboard widgets
│   │   │   ├── DashboardCard.tsx
│   │   │   ├── LowStockTable.tsx
│   │   │   ├── RecentTransactions.tsx
│   │   │   └── StockMovementChart.tsx
│   │   ├── products/
│   │   │   └── ProductForm.tsx
│   │   ├── suppliers/
│   │   │   └── SupplierForm.tsx
│   │   ├── transactions/
│   │   │   └── TransactionForm.tsx
│   │   └── purchase-orders/
│   │       └── PurchaseOrderForm.tsx
│   ├── context/
│   │   └── AuthContext.tsx      # Auth state & session
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   └── useToast.ts
│   ├── lib/
│   │   └── supabase.ts          # Supabase client
│   ├── pages/
│   │   ├── auth/Login.tsx
│   │   ├── dashboard/Dashboard.tsx
│   │   ├── products/
│   │   ├── categories/
│   │   ├── suppliers/
│   │   ├── transactions/
│   │   ├── purchase-orders/
│   │   ├── reports/
│   │   ├── profile/
│   │   └── NotFound.tsx
│   ├── routes/
│   │   ├── ProtectedRoute.tsx
│   │   └── RoleBasedRoute.tsx
│   ├── types/index.ts            # All TypeScript types
│   ├── utils/
│   │   ├── constants.ts
│   │   └── formatters.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env
├── index.html
├── tailwind.config.ts
├── tsconfig.json
└── vite.config.ts
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) account (free tier works)

### 1. Clone the repository

```bash
git clone https://github.com/your-username/warehouse-management-system.git
cd warehouse-management-system
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the root:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Set up Supabase (see below)

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 🗄 Supabase Setup

### Step 1 — Create a Supabase project

Go to [supabase.com](https://supabase.com), create a new project, and copy your **Project URL** and **Anon Key** from:

```
Project Settings → API → Project URL & anon/public key
```

### Step 2 — Run the Database Schema

In your Supabase project go to **SQL Editor** and run the following:

```sql
-- PROFILES
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  role text not null default 'staff' check (role in ('admin', 'manager', 'staff')),
  created_at timestamptz default now()
);

-- CATEGORIES
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  description text,
  created_at timestamptz default now()
);

-- SUPPLIERS
create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  address text,
  contact_person text,
  notes text,
  created_at timestamptz default now()
);

-- PRODUCTS
create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text unique not null,
  name text not null,
  description text,
  category_id uuid references public.categories(id) on delete set null,
  supplier_id uuid references public.suppliers(id) on delete set null,
  unit_price numeric not null default 0,
  quantity integer not null default 0,
  reorder_level integer not null default 0,
  location_in_warehouse text,
  unit_type text default 'pcs',
  status text default 'active' check (status in ('active', 'inactive')),
  image_url text,
  created_at timestamptz default now()
);

-- INVENTORY TRANSACTIONS
create table public.inventory_transactions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete cascade,
  type text not null check (type in ('stock_in', 'stock_out', 'adjustment')),
  quantity integer not null,
  note text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

-- PURCHASE ORDERS
create table public.purchase_orders (
  id uuid primary key default gen_random_uuid(),
  po_number text unique not null,
  supplier_id uuid references public.suppliers(id) on delete set null,
  order_date date default current_date,
  expected_date date,
  status text default 'pending' check (status in ('pending', 'received', 'cancelled')),
  total_amount numeric default 0,
  notes text,
  created_at timestamptz default now()
);

-- PURCHASE ORDER ITEMS
create table public.purchase_order_items (
  id uuid primary key default gen_random_uuid(),
  purchase_order_id uuid references public.purchase_orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete cascade,
  quantity integer not null,
  unit_price numeric not null,
  subtotal numeric not null
);

-- AUTO-CREATE PROFILE ON SIGNUP
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'staff')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

### Step 3 — Run RLS Policies

```sql
-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.suppliers enable row level security;
alter table public.products enable row level security;
alter table public.inventory_transactions enable row level security;
alter table public.purchase_orders enable row level security;
alter table public.purchase_order_items enable row level security;

-- Helper function to avoid RLS recursion
create or replace function public.get_my_role()
returns text language sql stable security definer as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Profiles
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_all_admin" on public.profiles for all using (public.get_my_role() = 'admin');

-- Categories
create policy "categories_select" on public.categories for select using (auth.role() = 'authenticated');
create policy "categories_insert" on public.categories for insert with check (public.get_my_role() in ('admin', 'manager'));
create policy "categories_update" on public.categories for update using (public.get_my_role() in ('admin', 'manager'));
create policy "categories_delete" on public.categories for delete using (public.get_my_role() in ('admin', 'manager'));

-- Suppliers
create policy "suppliers_select" on public.suppliers for select using (auth.role() = 'authenticated');
create policy "suppliers_insert" on public.suppliers for insert with check (public.get_my_role() in ('admin', 'manager'));
create policy "suppliers_update" on public.suppliers for update using (public.get_my_role() in ('admin', 'manager'));
create policy "suppliers_delete" on public.suppliers for delete using (public.get_my_role() in ('admin', 'manager'));

-- Products
create policy "products_select" on public.products for select using (auth.role() = 'authenticated');
create policy "products_insert" on public.products for insert with check (public.get_my_role() in ('admin', 'manager'));
create policy "products_update" on public.products for update using (public.get_my_role() in ('admin', 'manager'));
create policy "products_delete" on public.products for delete using (public.get_my_role() in ('admin', 'manager'));

-- Transactions
create policy "transactions_select" on public.inventory_transactions for select using (auth.role() = 'authenticated');
create policy "transactions_insert" on public.inventory_transactions for insert with check (auth.role() = 'authenticated');
create policy "transactions_update" on public.inventory_transactions for update using (public.get_my_role() in ('admin', 'manager'));
create policy "transactions_delete" on public.inventory_transactions for delete using (public.get_my_role() in ('admin', 'manager'));

-- Purchase Orders
create policy "purchase_orders_select" on public.purchase_orders for select using (auth.role() = 'authenticated');
create policy "purchase_orders_insert" on public.purchase_orders for insert with check (public.get_my_role() in ('admin', 'manager'));
create policy "purchase_orders_update" on public.purchase_orders for update using (public.get_my_role() in ('admin', 'manager'));
create policy "purchase_orders_delete" on public.purchase_orders for delete using (public.get_my_role() in ('admin', 'manager'));

-- Purchase Order Items
create policy "po_items_select" on public.purchase_order_items for select using (auth.role() = 'authenticated');
create policy "po_items_insert" on public.purchase_order_items for insert with check (public.get_my_role() in ('admin', 'manager'));
create policy "po_items_update" on public.purchase_order_items for update using (public.get_my_role() in ('admin', 'manager'));
create policy "po_items_delete" on public.purchase_order_items for delete using (public.get_my_role() in ('admin', 'manager'));
```

### Step 4 — Disable Email Confirmations (for easy testing)

```
Supabase → Authentication → Providers → Email → Disable "Confirm email"
```

### Step 5 — Create your first Admin user

Go to **Supabase → Authentication → Users → Add User**, create a user, then run:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your@email.com';
```

---

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon/public key |

---

## 📄 Pages & Modules

| Page | Path | Description |
|---|---|---|
| Login | `/login` | Supabase auth login |
| Dashboard | `/dashboard` | KPIs, charts, alerts |
| Products | `/products` | Product list with search & filters |
| Product Details | `/products/:id` | Stock info + transaction history |
| Add/Edit Product | `/products/new`, `/products/:id/edit` | Product form |
| Categories | `/categories` | Category CRUD |
| Suppliers | `/suppliers` | Supplier list |
| Supplier Details | `/suppliers/:id` | Supplier info + linked products |
| Transactions | `/transactions` | Stock movement log |
| Purchase Orders | `/purchase-orders` | PO list |
| PO Details | `/purchase-orders/:id` | PO items + receive/cancel |
| Reports | `/reports` | Inventory, low stock, movements, categories |
| Profile | `/profile` | View/edit own profile |

---

## 🗃 Database Schema

```
profiles          → id, full_name, email, role
categories        → id, name, description
suppliers         → id, name, email, phone, address, contact_person, notes
products          → id, sku, name, category_id, supplier_id, unit_price, quantity, reorder_level, ...
inventory_transactions → id, product_id, type, quantity, note, created_by
purchase_orders   → id, po_number, supplier_id, order_date, status, total_amount
purchase_order_items   → id, purchase_order_id, product_id, quantity, unit_price, subtotal
```

---

## 📜 Scripts

```bash
# Development
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# TypeScript check
npm run tsc
```

---

## 🔒 Security

- All tables protected with **Row Level Security (RLS)**
- Role checks use a `security definer` function to prevent RLS recursion
- Routes protected at both the frontend (React Router) and database level
- Staff users cannot mutate protected resources even via direct API calls

---

## 📝 License

MIT License — free to use for personal and commercial projects.

---

## 🙌 Built With

- [Supabase](https://supabase.com) — Backend, Auth, Database
- [React](https://reactjs.org) — UI Framework
- [Tailwind CSS](https://tailwindcss.com) — Styling
- [Recharts](https://recharts.org) — Charts
- [Lucide](https://lucide.dev) — Icons
- [React Hook Form](https://react-hook-form.com) — Forms
- [Zod](https://zod.dev) — Validation 