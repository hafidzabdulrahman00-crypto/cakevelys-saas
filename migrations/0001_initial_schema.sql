-- Skema Database Awal Cakevelys SaaS (Cloudflare D1 / SQLite)
-- Seluruh tabel bisnis memiliki kolom business_id untuk isolasi Multi-Tenant SaaS.

CREATE TABLE IF NOT EXISTS businesses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  tagline TEXT DEFAULT '',
  owner_name TEXT DEFAULT '',
  instagram_handle TEXT DEFAULT '',
  max_orders_per_day INTEGER NOT NULL DEFAULT 5,
  max_hours_per_day REAL NOT NULL DEFAULT 9,
  payment_deadline_hours INTEGER NOT NULL DEFAULT 6,
  monthly_overhead_estimate INTEGER NOT NULL DEFAULT 0,
  static_qris_string TEXT DEFAULT '',
  bank_fallback_info TEXT DEFAULT '',
  terms_text TEXT DEFAULT '',
  catalog_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  name TEXT NOT NULL,
  instagram_handle TEXT DEFAULT '-',
  phone TEXT DEFAULT '-',
  notes TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_customers_business ON customers (business_id);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  order_code TEXT NOT NULL,
  customer_id TEXT,
  customer_name TEXT NOT NULL,
  customer_instagram TEXT DEFAULT '-',
  delivery_date TEXT NOT NULL,
  delivery_time TEXT DEFAULT '13:00',
  delivery_method TEXT DEFAULT 'Kurir Instant',
  is_same_day INTEGER NOT NULL DEFAULT 0,
  items_json TEXT NOT NULL DEFAULT '[]',
  reference_image_url TEXT DEFAULT '',
  pricing_json TEXT NOT NULL DEFAULT '{}',
  payment_status TEXT NOT NULL DEFAULT 'pending_payment',
  payment_deadline TEXT DEFAULT '',
  payment_proof_name TEXT DEFAULT '',
  verified_at TEXT DEFAULT '',
  order_status TEXT NOT NULL DEFAULT 'unprocessed',
  reschedule_history_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_orders_business_date ON orders (business_id, delivery_date);
CREATE INDEX IF NOT EXISTS idx_orders_business_code ON orders (business_id, order_code);

CREATE TABLE IF NOT EXISTS complaints (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  order_id TEXT NOT NULL,
  order_code TEXT NOT NULL,
  customer_id TEXT,
  customer_name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT DEFAULT '',
  resolution_type TEXT NOT NULL,
  compensation_amount INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_complaints_business ON complaints (business_id);

CREATE TABLE IF NOT EXISTS suppliers (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  name TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'offline',
  lead_time_days INTEGER NOT NULL DEFAULT 0,
  is_backup INTEGER NOT NULL DEFAULT 0,
  contact TEXT DEFAULT '-',
  notes TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_suppliers_business ON suppliers (business_id);

CREATE TABLE IF NOT EXISTS inventory (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  name TEXT NOT NULL,
  unit TEXT NOT NULL DEFAULT 'pcs',
  current_stock REAL NOT NULL DEFAULT 0,
  min_threshold REAL NOT NULL DEFAULT 1,
  primary_supplier_id TEXT DEFAULT '',
  backup_supplier_id TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_inventory_business ON inventory (business_id);

CREATE TABLE IF NOT EXISTS purchases (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  supplier_id TEXT DEFAULT '',
  supplier_name TEXT NOT NULL,
  date TEXT NOT NULL,
  receipt_number TEXT DEFAULT '-',
  items_json TEXT NOT NULL DEFAULT '[]',
  total_cost INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'ordered',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_purchases_business ON purchases (business_id);
