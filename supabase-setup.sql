-- ============================================================
-- VERDANT TABLE — SUPABASE DATABASE SETUP
-- Run this entire script in Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE: tables
-- ============================================================
CREATE TABLE tables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_number TEXT UNIQUE NOT NULL,
    qr_code_url TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS Policies for tables
ALTER TABLE tables ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active tables" ON tables
    FOR SELECT USING (is_active = true);

CREATE POLICY "Staff can manage tables" ON tables
    FOR ALL USING (auth.role() = 'authenticated');

-- ============================================================
-- TABLE: menu_items
-- ============================================================
CREATE TABLE menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    category TEXT NOT NULL CHECK (category IN ('Bowls','Smoothies','Sandwiches','Mains','Beverages')),
    image_url TEXT NOT NULL,
    available_addons JSONB DEFAULT '[]'::jsonb,
    in_stock BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS Policies for menu_items
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view in-stock menu items" ON menu_items
    FOR SELECT USING (in_stock = true);

CREATE POLICY "Staff can manage menu items" ON menu_items
    FOR ALL USING (auth.role() = 'authenticated');

-- ============================================================
-- TABLE: orders
-- ============================================================
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT UNIQUE NOT NULL,
    order_source TEXT NOT NULL CHECK (order_source IN ('dine_in','takeaway','delivery')),
    table_number TEXT, -- only for dine_in
    customer_name TEXT NOT NULL,
    customer_email TEXT, -- required for takeaway/delivery
    customer_phone TEXT NOT NULL,
    items JSONB NOT NULL,
    delivery_address JSONB, -- only for delivery
    subtotal NUMERIC(10,2) NOT NULL,
    delivery_charge NUMERIC(10,2) DEFAULT 0,
    discount_amount NUMERIC(10,2) DEFAULT 0,
    total NUMERIC(10,2) NOT NULL,
    payment_method TEXT NOT NULL CHECK (payment_method IN ('pay_at_table','razorpay')),
    payment_id TEXT,
    payment_status TEXT NOT NULL CHECK (payment_status IN ('pending','paid','failed','pay_at_table')),
    order_status TEXT NOT NULL DEFAULT 'received' CHECK (order_status IN ('received','preparing','ready','served','out_for_delivery','delivered','ready_for_pickup')),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- RLS Policies for orders
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view all orders" ON orders
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Service role can insert orders" ON orders
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Staff can update orders" ON orders
    FOR UPDATE USING (auth.role() = 'authenticated');

-- ============================================================
-- TABLE: discount_codes
-- ============================================================
CREATE TABLE discount_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('percentage','fixed')),
    value NUMERIC(10,2) NOT NULL CHECK (value > 0),
    active BOOLEAN DEFAULT true
);

-- RLS Policies for discount_codes
ALTER TABLE discount_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active discount codes" ON discount_codes
    FOR SELECT USING (active = true);

CREATE POLICY "Staff can manage discount codes" ON discount_codes
    FOR ALL USING (auth.role() = 'authenticated');

-- ============================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================
CREATE INDEX idx_orders_order_source ON orders(order_source);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_table_number ON orders(table_number) WHERE order_source = 'dine_in';
CREATE INDEX idx_menu_items_category ON menu_items(category);

-- ============================================================
-- SEED DATA: tables (T1–T10)
-- ============================================================
INSERT INTO tables (table_number, qr_code_url, is_active) VALUES
    ('T1', 'http://localhost:3000/order/table/T1', true),
    ('T2', 'http://localhost:3000/order/table/T2', true),
    ('T3', 'http://localhost:3000/order/table/T3', true),
    ('T4', 'http://localhost:3000/order/table/T4', true),
    ('T5', 'http://localhost:3000/order/table/T5', true),
    ('T6', 'http://localhost:3000/order/table/T6', true),
    ('T7', 'http://localhost:3000/order/table/T7', true),
    ('T8', 'http://localhost:3000/order/table/T8', true),
    ('T9', 'http://localhost:3000/order/table/T9', true),
    ('T10', 'http://localhost:3000/order/table/T10', true);

-- ============================================================
-- SEED DATA: menu_items (14 items with add-ons on 4+ items)
-- ============================================================
-- BOWLS
INSERT INTO menu_items (name, description, price, category, image_url, available_addons, in_stock) VALUES
('Quinoa Power Bowl', 'Protein-packed quinoa with roasted veggies, avocado, and tahini drizzle', 320, 'Bowls', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400', '[{"name": "Extra Cheese", "price": 30}, {"name": "Extra Protein (Chicken)", "price": 60}, {"name": "No Onion", "price": 0}]', true),
('Mediterranean Veggie Bowl', 'Hummus, falafel, tabbouleh, pickled veggies, and garlic sauce', 290, 'Bowls', 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400', '[{"name": "Extra Hummus", "price": 25}, {"name": "Extra Falafel (2pcs)", "price": 40}, {"name": "No Pickles", "price": 0}]', true),
('Grilled Chicken Bowl', 'Herb-marinated chicken, wild rice, steamed broccoli, and lemon herb sauce', 350, 'Bowls', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', '[{"name": "Extra Chicken", "price": 70}, {"name": "Extra Veggies", "price": 30}, {"name": "Spicy Sauce", "price": 0}]', true);

-- SMOOTHIES
INSERT INTO menu_items (name, description, price, category, image_url, available_addons, in_stock) VALUES
('Green Detox Smoothie', 'Spinach, kale, green apple, cucumber, mint, and lemon', 180, 'Smoothies', 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=400', '[{"name": "Protein Powder", "price": 50}, {"name": "Chia Seeds", "price": 20}, {"name": "No Mint", "price": 0}]', true),
('Berry Blast Smoothie', 'Mixed berries, banana, Greek yogurt, and honey', 190, 'Smoothies', 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=400', '[{"name": "Protein Powder", "price": 50}, {"name": "Almond Butter", "price": 30}, {"name": "No Honey", "price": 0}]', true),
('Mango Tango Smoothie', 'Fresh mango, coconut milk, pineapple, and turmeric', 170, 'Smoothies', 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=400', '[]', true);

-- SANDWICHES
INSERT INTO menu_items (name, description, price, category, image_url, available_addons, in_stock) VALUES
('Avocado Grilled Sandwich', 'Smashed avocado, tomato, arugula, and feta on sourdough', 220, 'Sandwiches', 'https://images.unsplash.com/photo-1603046891740-1896a54d33ec?w=400', '[{"name": "Extra Cheese", "price": 30}, {"name": "Add Egg", "price": 25}, {"name": "Gluten-Free Bread", "price": 40}]', true),
('Paneer Tikka Sandwich', 'Spiced paneer tikka, mint chutney, onions, and peppers on ciabatta', 200, 'Sandwiches', 'https://images.unsplash.com/photo-1607013251379-e6eecfffe234?w=400', '[{"name": "Extra Paneer", "price": 50}, {"name": "Extra Chutney", "price": 15}, {"name": "No Onion", "price": 0}]', true),
('Club Sandwich', 'Triple-decker with grilled chicken, bacon, lettuce, tomato, and mayo', 240, 'Sandwiches', 'https://images.unsplash.com/photo-1553909489-cd47e0ef937f?w=400', '[{"name": "Extra Bacon", "price": 40}, {"name": "Add Cheese", "price": 30}, {"name": "No Mayo", "price": 0}]', true);

-- MAINS
INSERT INTO menu_items (name, description, price, category, image_url, available_addons, in_stock) VALUES
('Pesto Pasta', 'Fusilli in fresh basil pesto with cherry tomatoes and pine nuts', 380, 'Mains', 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=400', '[{"name": "Extra Chicken", "price": 70}, {"name": "Extra Pine Nuts", "price": 40}, {"name": "Gluten-Free Pasta", "price": 50}]', true),
('Grilled Veggie Platter', 'Seasonal vegetables with herb quinoa and tahini dressing', 340, 'Mains', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', '[{"name": "Add Halloumi", "price": 60}, {"name": "Extra Quinoa", "price": 30}, {"name": "Spicy Harissa", "price": 0}]', true);

-- BEVERAGES
INSERT INTO menu_items (name, description, price, category, image_url, available_addons, in_stock) VALUES
('Cold Brew Coffee', 'Steeped 18 hours, served over ice with oat milk option', 150, 'Beverages', 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=400', '[{"name": "Oat Milk", "price": 20}, {"name": "Vanilla Syrup", "price": 15}, {"name": "Extra Shot", "price": 30}]', true),
('Fresh Lime Soda', 'Fresh lime juice, soda water, mint, and a pinch of salt', 90, 'Beverages', 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400', '[{"name": "Add Ginger", "price": 10}, {"name": "Less Sweet", "price": 0}, {"name": "Mint Garnish", "price": 0}]', true);

-- ============================================================
-- SEED DATA: discount_codes
-- ============================================================
INSERT INTO discount_codes (code, type, value, active) VALUES
    ('FRESH10', 'percentage', 10, true),
    ('WELCOME50', 'fixed', 50, true);

-- ============================================================
-- VERIFICATION QUERIES (run after to confirm)
-- ============================================================
-- SELECT * FROM tables ORDER BY table_number;
-- SELECT * FROM menu_items ORDER BY category, name;
-- SELECT * FROM discount_codes;
-- SELECT * FROM orders LIMIT 5;