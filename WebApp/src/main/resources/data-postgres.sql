-- Sample data for PostgreSQL
-- This file is loaded when using the postgres profile

-- Initialize roles (use ON CONFLICT to avoid duplicates on restart)
INSERT INTO roles (id, name) VALUES (1, 'ROLE_USER') ON CONFLICT (id) DO NOTHING;
INSERT INTO roles (id, name) VALUES (2, 'ROLE_ADMIN') ON CONFLICT (id) DO NOTHING;
INSERT INTO roles (id, name) VALUES (3, 'ROLE_MANAGER') ON CONFLICT (id) DO NOTHING;

-- Create default admin user if not exists
-- Username: admin
-- Password: admin123
-- Email: admin@inventory.com
-- Password is BCrypt encoded with strength 10
INSERT INTO users (id, username, email, password, enabled)
VALUES (1, 'admin', 'admin@inventory.com', '$2a$10$xn3LI/AjqicFYZFruSwve.681477XaVNaUQbr1gioaWPn4t1KsnmG', true)
ON CONFLICT (id) DO NOTHING;

-- Assign ADMIN role to default admin user
INSERT INTO user_roles (user_id, role_id) VALUES (1, 2) ON CONFLICT DO NOTHING;

-- Reset sequences to avoid conflicts with manually inserted IDs
SELECT setval('users_id_seq', COALESCE((SELECT MAX(id) FROM users), 1));
SELECT setval('roles_id_seq', COALESCE((SELECT MAX(id) FROM roles), 3));

-- Sample inventory data with image URLs (only insert if table is empty)
INSERT INTO inventory_items (name, description, sku, quantity, price, category, supplier, reorder_level, image_url, active_for_shop, created_at, updated_at)
SELECT * FROM (VALUES
    ('Laptop Dell XPS 15', 'High-performance laptop with 16GB RAM and Intel Core i7 processor. Perfect for professionals and content creators.', 'LAPTOP-001', 25, 1299.99::numeric, 'Electronics', 'Dell Inc.', 10, 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Wireless Mouse', 'Ergonomic wireless mouse with USB receiver. Features adjustable DPI and silent clicks.', 'MOUSE-001', 150, 29.99::numeric, 'Accessories', 'Logitech', 50, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Office Chair', 'Ergonomic office chair with lumbar support. Breathable mesh back and adjustable armrests.', 'CHAIR-001', 40, 249.99::numeric, 'Furniture', 'ErgoSupply', 15, 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=800', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('USB-C Cable 2m', 'High-speed USB-C to USB-C cable supporting 100W power delivery and 10Gbps data transfer.', 'CABLE-001', 200, 12.99::numeric, 'Accessories', 'TechCables', 100, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Monitor 27 inch', '4K UHD monitor with HDR support. IPS panel with 99% sRGB color accuracy.', 'MONITOR-001', 35, 449.99::numeric, 'Electronics', 'Samsung', 20, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Desk Lamp LED', 'Adjustable LED desk lamp with touch control. Multiple color temperatures and brightness levels.', 'LAMP-001', 75, 39.99::numeric, 'Accessories', 'BrightLight', 30, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Mechanical Keyboard', 'RGB mechanical keyboard with brown switches. Full N-key rollover and programmable macros.', 'KEYBOARD-001', 60, 129.99::numeric, 'Electronics', 'Razer', 25, 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=800', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Webcam HD', '1080p webcam with built-in microphone. Auto-focus and low-light correction.', 'WEBCAM-001', 45, 79.99::numeric, 'Electronics', 'Logitech', 20, 'https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=800', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Notebook A4', 'Ruled notebook 200 pages. Premium paper quality, lay-flat binding.', 'NOTEBOOK-001', 300, 4.99::numeric, 'Stationery', 'PaperWorks', 150, 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=800', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Whiteboard Markers Set', 'Set of 4 colored whiteboard markers. Low-odor, easy-erase formula.', 'MARKER-001', 120, 8.99::numeric, 'Stationery', 'OfficeSupply', 60, 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
) AS v(name, description, sku, quantity, price, category, supplier, reorder_level, image_url, active_for_shop, created_at, updated_at)
WHERE NOT EXISTS (SELECT 1 FROM inventory_items LIMIT 1);

-- Product specifications (only insert if products exist and specs don't)
INSERT INTO product_specifications (inventory_item_id, spec_key, spec_value, display_order)
SELECT * FROM (VALUES
-- Laptop specs
(1, 'Processor', 'Intel Core i7-12700H', 1),
(1, 'RAM', '16GB DDR5', 2),
(1, 'Storage', '512GB NVMe SSD', 3),
(1, 'Display', '15.6" 4K OLED', 4),
(1, 'Battery', 'Up to 13 hours', 5),
(1, 'Weight', '1.86 kg', 6),
-- Mouse specs
(2, 'Connection', '2.4GHz Wireless', 1),
(2, 'DPI', '400-4000 adjustable', 2),
(2, 'Battery Life', '18 months', 3),
(2, 'Buttons', '6 programmable', 4),
-- Chair specs
(3, 'Material', 'Mesh back, foam seat', 1),
(3, 'Max Weight', '300 lbs', 2),
(3, 'Adjustable Height', '16.5" - 20.5"', 3),
(3, 'Armrests', '4D adjustable', 4),
(3, 'Warranty', '5 years', 5),
-- Cable specs
(4, 'Length', '2 meters', 1),
(4, 'Power Delivery', '100W', 2),
(4, 'Data Transfer', '10Gbps USB 3.2', 3),
(4, 'Compatibility', 'USB-C devices', 4),
-- Monitor specs
(5, 'Resolution', '3840 x 2160 (4K)', 1),
(5, 'Panel Type', 'IPS', 2),
(5, 'Refresh Rate', '60Hz', 3),
(5, 'HDR', 'HDR10', 4),
(5, 'Ports', 'HDMI 2.0, DisplayPort 1.4, USB-C', 5),
-- Lamp specs
(6, 'Light Source', 'LED', 1),
(6, 'Color Temperature', '2700K-6500K', 2),
(6, 'Brightness', '500 lumens', 3),
(6, 'Power', '10W', 4),
-- Keyboard specs
(7, 'Switch Type', 'Cherry MX Brown', 1),
(7, 'Backlighting', 'RGB per-key', 2),
(7, 'Connection', 'USB-C wired', 3),
(7, 'Layout', 'Full-size 104 keys', 4),
-- Webcam specs
(8, 'Resolution', '1080p @ 30fps', 1),
(8, 'Field of View', '78 degrees', 2),
(8, 'Microphone', 'Dual stereo', 3),
(8, 'Focus', 'Autofocus', 4)
) AS v(inventory_item_id, spec_key, spec_value, display_order)
WHERE EXISTS (SELECT 1 FROM inventory_items WHERE id = 1)
AND NOT EXISTS (SELECT 1 FROM product_specifications LIMIT 1);
