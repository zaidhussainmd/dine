# Database Schema Documentation — Verdant Table

## Entity Relationship Diagram

```mermaid
erDiagram
    TABLES ||--o{ ORDERS : "table_number"
    MENU_ITEMS ||--o{ ORDERS : "items (jsonb)"
    DISCOUNT_CODES ||--o{ ORDERS : "code validation"

    TABLES {
        uuid id PK
        text table_number UK
        text qr_code_url
        boolean is_active
        timestamp created_at
    }

    MENU_ITEMS {
        uuid id PK
        text name
        text description
        numeric price
        text category
        text image_url
        jsonb available_addons
        boolean in_stock
        timestamp created_at
    }

    ORDERS {
        uuid id PK
        text order_number UK
        text order_source
        text table_number
        text customer_name
        text customer_email
        text customer_phone
        jsonb items
        jsonb delivery_address
        numeric subtotal
        numeric delivery_charge
        numeric discount_amount
        numeric total
        text payment_method
        text payment_id
        text payment_status
        text order_status
        timestamp created_at
        timestamp updated_at
    }

    DISCOUNT_CODES {
        uuid id PK
        text code UK
        text type
        numeric value
        boolean active
    }
```

## Table Definitions

### TABLE: `tables`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | Primary Key, Default `gen_random_uuid()` | Unique identifier |
| `table_number` | `text` | Unique, Not Null | Human-readable: "T1", "T12", etc. |
| `qr_code_url` | `text` | Not Null | Generated QR pointing to `/order/table/[table_number]` |
| `is_active` | `boolean` | Default `true` | Soft delete / deactivate table |
| `created_at` | `timestamp with time zone` | Default `now()` | Record creation time |

**RLS Policies:**
```sql
-- Public read for QR validation (anon key)
CREATE POLICY "Public can view active tables" ON tables
  FOR SELECT USING (is_active = true);

-- Authenticated staff can manage all tables
CREATE POLICY "Staff can manage tables" ON tables
  FOR ALL USING (auth.role() = 'authenticated');
```

---

### TABLE: `menu_items`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | Primary Key, Default `gen_random_uuid()` | Unique identifier |
| `name` | `text` | Not Null | Display name |
| `description` | `text` | Not Null | Menu description |
| `price` | `numeric(10,2)` | Not Null, Check `price >= 0` | Price in INR |
| Category |
| `category` | `text` | Not Null, Check IN ('Bowls','Smoothies','Sandwiches','Mains','Beverages') | Menu category |
| `image_url` | `text` | Not Null | Supabase Storage URL |
| `available_addons` | `jsonb` | Default `'[]'::jsonb` | Array of `{name: string, price: number}` |
| `in_stock` | `boolean` | Default `true` | Availability toggle |
| `created_at` | `timestamp with time zone` | Default `now()` | Record creation time |

**Example `available_addons`:**
```json
[
  {"name": "Extra Cheese", "price": 30},
  {"name": "Extra Protein", "price": 60},
  {"name": "No Onion", "price": 0}
]
```

**RLS Policies:**
```sql
-- Public read for menu display (anon key)
CREATE POLICY "Public can view in-stock menu items" ON menu_items
  FOR SELECT USING (in_stock = true);

-- Authenticated staff can manage all menu items
CREATE POLICY "Staff can manage menu items" ON menu_items
  FOR ALL USING (auth.role() = 'authenticated');
```

---

### TABLE: `orders`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | Primary Key, Default `gen_random_uuid()` | Unique identifier |
| `order_number` | `text` | Unique, Not Null | Format: "VT" + 4 digits (e.g., "VT0042") |
| `order_source` | `text` | Not Null, Check IN ('dine_in','takeaway','delivery') | **Critical: distinguishes flow** |
| `table_number` | `text` | Nullable | Only for `dine_in`, references `tables.table_number` |
| `customer_name` | `text` | Not Null | Customer name |
| `customer_email` | `text` | Nullable | Required for takeaway/delivery |
| `customer_phone` | `text` | Not Null | WhatsApp notifications |
| `items` | `jsonb` | Not Null | Array of CartItem with add-ons |
| `delivery_address` | `jsonb` | Nullable | Only for `delivery`: `{line1, city, state, pincode}` |
| `subtotal` | `numeric(10,2)` | Not Null | Sum of line items before discounts |
| `delivery_charge` | `numeric(10,2)` | Default `0` | ₹40 for delivery, free > ₹500 |
| `discount_amount` | `numeric(10,2)` | Default `0` | Applied discount value |
| `total` | `numeric(10,2)` | Not Null | Final amount charged |
| `payment_method` | `text` | Not Null, Check IN ('pay_at_table','razorpay') | Payment type |
| `payment_id` | `text` | Nullable | Razorpay payment ID |
| `payment_status` | `text` | Not Null, Check IN ('pending','paid','failed','pay_at_table') | Payment state |
| `order_status` | `text` | Not Null, Default 'received', Check IN ('received','preparing','ready','served','out_for_delivery','delivered','ready_for_pickup') | Kitchen/status pipeline |
| `created_at` | `timestamp with time zone` | Default `now()` | Order placed time |
| `updated_at` | `timestamp with time zone` | Default `now()` | Last status update |

**RLS Policies:**
```sql
-- Staff can read all orders
CREATE POLICY "Staff can view all orders" ON orders
  FOR SELECT USING (auth.role() = 'authenticated');

-- Staff can insert orders (from API routes with service role)
CREATE POLICY "Service role can insert orders" ON orders
  FOR INSERT WITH CHECK (true);

-- Staff can update order status
CREATE POLICY "Staff can update orders" ON orders
  FOR UPDATE USING (auth.role() = 'authenticated');
```

**Order Status Pipelines by Source:**

| order_source | Valid order_status Values |
|--------------|---------------------------|
| `dine_in` | `received` → `preparing` → `ready` → `served` |
| `takeaway` | `received` → `preparing` → `ready_for_pickup` |
| `delivery` | `received` → `preparing` → `out_for_delivery` → `delivered` |

---

### TABLE: `discount_codes`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | Primary Key, Default `gen_random_uuid()` | Unique identifier |
| `code` | `text` | Unique, Not Null | Code string: "FRESH10", "WELCOME50" |
| `type` | `text` | Not Null, Check IN ('percentage','fixed') | **Use "fixed" consistently, never "flat"** |
| `value` | `numeric(10,2)` | Not Null, Check `value > 0` | 10 for 10%, 50 for ₹50 |
| `active` | `boolean` | Default `true` | Toggle without deletion |

**Seed Data:**
```sql
INSERT INTO discount_codes (code, type, value, active) VALUES
  ('FRESH10', 'percentage', 10, true),
  ('WELCOME50', 'fixed', 50, true);
```

**RLS Policies:**
```sql
-- Public read for validation (anon key)
CREATE POLICY "Public can view active discount codes" ON discount_codes
  FOR SELECT USING (active = true);

-- Staff can manage discount codes
CREATE POLICY "Staff can manage discount codes" ON discount_codes
  FOR ALL USING (auth.role() = 'authenticated');
```

---

## Additional Notes

### Order Number Generation
Format: `VT` + 4-digit zero-padded sequence (VT0001, VT0002, ...)
Generated in `/api/create-order` using atomic counter or `MAX(order_number)` + 1.

### Cart Items JSON Structure (stored in `orders.items`)
```json
[
  {
    "id": "quinoa-power-bowl",
    "name": "Quinoa Power Bowl",
    "price": 320,
    "quantity": 2,
    "image": "https://...",
    "selectedAddOns": ["extra_cheese"]
  },
  {
    "id": "quinoa-power-bowl",
    "name": "Quinoa Power Bowl",
    "price": 320,
    "quantity": 1,
    "image": "https://...",
    "selectedAddOns": ["no_onion"]
  }
]
```
**Note:** Same `id` with different `selectedAddOns` = separate line items (composite key).

### Delivery Address JSON Structure (stored in `orders.delivery_address`)
```json
{
  "line1": "123 Banjara Hills Road",
  "city": "Hyderabad",
  "state": "Telangana",
  "pincode": "500034"
}
```

### Supabase Storage Buckets
- `menu-images` — Public read, authenticated write
- Path convention: `menu-items/{item_id}.{ext}`

### Indexes for Performance
```sql
CREATE INDEX idx_orders_order_source ON orders(order_source);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_table_number ON orders(table_number) WHERE order_source = 'dine_in';
CREATE INDEX idx_menu_items_category ON menu_items(category);
```