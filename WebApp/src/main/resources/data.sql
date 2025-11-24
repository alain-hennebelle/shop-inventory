-- Sample data for inventory items (optional - loaded automatically by Spring Boot)

-- Initialize roles
INSERT INTO roles (id, name) VALUES (1, 'ROLE_USER');
INSERT INTO roles (id, name) VALUES (2, 'ROLE_ADMIN');
INSERT INTO roles (id, name) VALUES (3, 'ROLE_MANAGER');

-- Create default admin user
-- Username: admin
-- Password: admin123
-- Email: admin@inventory.com
-- Password is BCrypt encoded with strength 10
INSERT INTO users (id, username, email, password, enabled)
VALUES (1, 'admin', 'admin@inventory.com', '$2a$10$xn3LI/AjqicFYZFruSwve.681477XaVNaUQbr1gioaWPn4t1KsnmG', true);

-- Assign ADMIN role to default admin user
INSERT INTO user_roles (user_id, role_id) VALUES (1, 2);

-- Sample inventory data
INSERT INTO inventory_items (name, description, sku, quantity, price, category, supplier, reorder_level, created_at, updated_at)
VALUES
    ('Laptop Dell XPS 15', 'High-performance laptop with 16GB RAM', 'LAPTOP-001', 25, 1299.99, 'Electronics', 'Dell Inc.', 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Wireless Mouse', 'Ergonomic wireless mouse with USB receiver', 'MOUSE-001', 150, 29.99, 'Accessories', 'Logitech', 50, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Office Chair', 'Ergonomic office chair with lumbar support', 'CHAIR-001', 40, 249.99, 'Furniture', 'ErgoSupply', 15, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('USB-C Cable 2m', 'High-speed USB-C to USB-C cable', 'CABLE-001', 200, 12.99, 'Accessories', 'TechCables', 100, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Monitor 27 inch', '4K UHD monitor with HDR support', 'MONITOR-001', 35, 449.99, 'Electronics', 'Samsung', 20, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Desk Lamp LED', 'Adjustable LED desk lamp with touch control', 'LAMP-001', 75, 39.99, 'Accessories', 'BrightLight', 30, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Mechanical Keyboard', 'RGB mechanical keyboard with brown switches', 'KEYBOARD-001', 60, 129.99, 'Electronics', 'Razer', 25, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Webcam HD', '1080p webcam with built-in microphone', 'WEBCAM-001', 45, 79.99, 'Electronics', 'Logitech', 20, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Notebook A4', 'Ruled notebook 200 pages', 'NOTEBOOK-001', 300, 4.99, 'Stationery', 'PaperWorks', 150, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('Whiteboard Markers Set', 'Set of 4 colored whiteboard markers', 'MARKER-001', 120, 8.99, 'Stationery', 'OfficeSupply', 60, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
