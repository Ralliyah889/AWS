-- ============================================================================
-- DATABASE SCHEMA: GroceryNow FMCG Distribution Cloud
-- RDBMS: MySQL (InnoDB Engine)
-- Includes: PKs, FKs, Indexes, Automatic Triggers, and Seed Sample Data
-- ============================================================================

CREATE DATABASE IF NOT EXISTS grocerynow;
USE grocerynow;

-- Drop tables in reverse order of dependencies if they already exist
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS reports;
DROP TABLE IF EXISTS deliveries;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS inventory;
DROP TABLE IF EXISTS warehouses;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS users;

-- ============================================================================
-- 1. USERS TABLE
-- Tracks enterprise operators, system administrators, and third-party auditors.
-- ============================================================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL COMMENT 'Bcrypt encrypted password hash',
    role ENUM('Administrator', 'Operator', 'Auditor') NOT NULL DEFAULT 'Operator',
    email VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- 2. PRODUCTS TABLE
-- Master catalog of FMCG grocery products with categories and safety stock thresholds.
-- ============================================================================
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(50) NOT NULL UNIQUE COMMENT 'Unique stock keeping unit (e.g. SKU-ORG-BAN)',
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL COMMENT 'Product categories (Produce, Dairy, Frozen, Packaged, Bakery)',
    price DECIMAL(10, 2) NOT NULL COMMENT 'Unit price of the item',
    safety_threshold INT NOT NULL DEFAULT 500 COMMENT 'Reorder alert baseline trigger quantity',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- 3. WAREHOUSES TABLE
-- Tracks regional logistics hubs, telemetry status, and active carrier berths.
-- ============================================================================
CREATE TABLE warehouses (
    id VARCHAR(50) PRIMARY KEY COMMENT 'Short-code identification (e.g. east, west, south, central)',
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    capacity_sqft INT NOT NULL DEFAULT 0 COMMENT 'Total storage footprint in square feet',
    temp_celsius DECIMAL(5, 2) NOT NULL DEFAULT 4.0 COMMENT 'Calibrated telemetry cold chain temperature',
    humidity_pct DECIMAL(5, 2) NOT NULL DEFAULT 60.0 COMMENT 'Calibrated telemetry relative humidity %',
    active_trucks INT NOT NULL DEFAULT 0 COMMENT 'Currently docked shipping trucks',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- 4. INVENTORY TABLE
-- Relates products to warehouses, tracking active units in stock.
-- ============================================================================
CREATE TABLE inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    warehouse_id VARCHAR(50) NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    last_restocked TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE,
    CONSTRAINT uq_product_warehouse UNIQUE (product_id, warehouse_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- 5. ORDERS TABLE
-- Holds the metadata of logistics customer orders.
-- ============================================================================
CREATE TABLE orders (
    id VARCHAR(50) PRIMARY KEY COMMENT 'Order number (e.g., G-8812)',
    customer_name VARCHAR(255) NOT NULL,
    order_date DATE NOT NULL,
    status ENUM('Pending', 'Packing', 'Shipped', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Pending',
    destination_address VARCHAR(255) NOT NULL,
    warehouse_id VARCHAR(50) NOT NULL,
    total_value DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- 6. ORDER ITEMS TABLE
-- N-to-N relation mapping product listings inside individual order manifests.
-- ============================================================================
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(50) NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL COMMENT 'Unit price locked at dispatch time',
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- 7. DELIVERIES TABLE
-- Tracks carrier assignments, dispatch timers, transit logs, and SLA compliances.
-- ============================================================================
CREATE TABLE deliveries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(50) NOT NULL UNIQUE,
    carrier_name VARCHAR(100) NOT NULL COMMENT 'e.g. FedEx, UPS Ground, Private Fleet',
    tracking_number VARCHAR(100) NOT NULL UNIQUE,
    dispatch_time DATETIME DEFAULT NULL,
    estimated_delivery DATETIME DEFAULT NULL,
    actual_delivery DATETIME DEFAULT NULL,
    delivery_status ENUM('Scheduled', 'In Transit', 'Out for Delivery', 'Delivered', 'Failed') NOT NULL DEFAULT 'Scheduled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- 8. REPORTS TABLE
-- Caches generated analytics compiles, parameters, and query parameters.
-- ============================================================================
CREATE TABLE reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    report_name VARCHAR(255) NOT NULL,
    report_type ENUM('Sales Channel', 'Inventory Turnover', 'SLA Compliance') NOT NULL,
    compiled_by_user_id INT DEFAULT NULL,
    filters_applied JSON DEFAULT NULL COMMENT 'JSON storage of report scope parameters',
    summary_metrics JSON DEFAULT NULL COMMENT 'JSON cache of report summary indicators',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (compiled_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- 9. AUDIT LOGS TABLE
-- Tracks user interaction activities for logging and audit histories.
-- ============================================================================
CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT DEFAULT NULL COMMENT 'NULL represents system automated actions',
    action_type VARCHAR(100) NOT NULL COMMENT 'LOGIN, DEFRAGMENT_SPACE, ADJUST_STOCK, UPDATE_ORDER_STATUS, DELETE_PRODUCT',
    table_name VARCHAR(100) DEFAULT NULL,
    record_id VARCHAR(100) DEFAULT NULL,
    action_description TEXT NOT NULL,
    ip_address VARCHAR(45) DEFAULT NULL COMMENT 'Supports IPv4 and IPv6',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================================
-- PERFORMANCE OPTIMIZING INDEXES
-- Indexing fields frequently used inside WHERE, JOIN, and ORDER BY queries.
-- ============================================================================

-- Fast lookup of products by their natural unique SKU identifier
CREATE INDEX idx_products_sku ON products(sku);

-- Optimize category filtering and catalog groupings
CREATE INDEX idx_products_category ON products(category);

-- Optimize stock reporting per product per warehouse
CREATE INDEX idx_inventory_prod_wh ON inventory(product_id, warehouse_id);

-- Optimize order searching by customer name
CREATE INDEX idx_orders_customer ON orders(customer_name);

-- Optimize analytics query compilation for orders filtered by date and status
CREATE INDEX idx_orders_status_date ON orders(status, order_date);

-- Optimize delivery fleet lookup and tracking checks
CREATE INDEX idx_deliveries_tracking ON deliveries(tracking_number);
CREATE INDEX idx_deliveries_status ON deliveries(delivery_status);

-- Optimize audit log lookups by actor and action category
CREATE INDEX idx_audit_logs_user_action ON audit_logs(user_id, action_type);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(created_at);


-- ============================================================================
-- AUTOMATED TRIGGERS
-- Auto-generates audit logs when order status is updated or stocks are adjusted.
-- ============================================================================

DELIMITER $$

-- Trigger 1: Log inventory adjustment logs automatically
CREATE TRIGGER tr_after_inventory_update
AFTER UPDATE ON inventory
FOR EACH ROW
BEGIN
    IF OLD.quantity <> NEW.quantity THEN
        INSERT INTO audit_logs (user_id, action_type, table_name, record_id, action_description)
        VALUES (
            NULL, -- System Action
            'ADJUST_STOCK',
            'inventory',
            NEW.id,
            CONCAT('Product ID ', NEW.product_id, ' stock level modified in warehouse "', NEW.warehouse_id, '". Adjusted from ', OLD.quantity, ' to ', NEW.quantity, ' units.')
        );
    END IF;
END$$

-- Trigger 2: Log order milestone advancements automatically
CREATE TRIGGER tr_after_order_update
AFTER UPDATE ON orders
FOR EACH ROW
BEGIN
    IF OLD.status <> NEW.status THEN
        INSERT INTO audit_logs (user_id, action_type, table_name, record_id, action_description)
        VALUES (
            NULL, -- System Action
            'UPDATE_ORDER_STATUS',
            'orders',
            NEW.id,
            CONCAT('Order #', NEW.id, ' status advanced from "', OLD.status, '" to "', NEW.status, '".')
        );
    END IF;
END$$

DELIMITER ;


-- ============================================================================
-- SEED SAMPLE DATABASE DATA
-- Populates the tables with realistic corporate grocery logistics dataset.
-- ============================================================================

-- 1. Users
INSERT INTO users (id, username, password_hash, role, email) VALUES
(1, 'admin', '$2b$12$R9h/lIPsI3C6yGBj6c4.E.c.rXjR0M1J/aVfX36eB58fT7e3.2.S.', 'Administrator', 'admin@grocerynow.com'),
(2, 'operator_east', '$2b$12$R9h/lIPsI3C6yGBj6c4.E.c.rXjR0M1J/aVfX36eB58fT7e3.2.S.', 'Operator', 'east_op@grocerynow.com'),
(3, 'operator_west', '$2b$12$R9h/lIPsI3C6yGBj6c4.E.c.rXjR0M1J/aVfX36eB58fT7e3.2.S.', 'Operator', 'west_op@grocerynow.com'),
(4, 'auditor_global', '$2b$12$R9h/lIPsI3C6yGBj6c4.E.c.rXjR0M1J/aVfX36eB58fT7e3.2.S.', 'Auditor', 'audit_corp@grocerynow.com');

-- 2. Warehouses
INSERT INTO warehouses (id, name, location, capacity_sqft, temp_celsius, humidity_pct, active_trucks) VALUES
('east', 'US-East Logistics Hub', 'New Jersey, NJ', 150000, 4.0, 62.0, 5),
('west', 'US-West Logistics Hub', 'Oakland, CA', 95000, 5.0, 58.0, 3),
('central', 'US-Central Depot', 'Chicago, IL', 200000, 2.0, 65.0, 8),
('south', 'US-South Hub', 'Dallas, TX', 120000, 6.0, 55.0, 4);

-- 3. Products
INSERT INTO products (id, sku, name, category, price, safety_threshold) VALUES
(1, 'SKU-ORG-BAN', 'Fresh Organic Bananas', 'Produce', 1.89, 400),
(2, 'SKU-DAI-YOG', 'Greek Yogurt Strawberry 6pk', 'Dairy', 5.49, 300),
(3, 'SKU-BAK-SOU', 'Artisanal Sourdough Loaf', 'Bakery', 4.25, 200),
(4, 'SKU-DAI-ALM', 'Organic Unsweetened Almond Milk', 'Dairy', 3.99, 300),
(5, 'SKU-FRO-PIZ', 'Premium Frozen Thin Crust Pizza', 'Frozen', 8.99, 500),
(6, 'SKU-PAN-OIL', 'Extra Virgin Olive Oil 1L', 'Packaged', 14.50, 150),
(7, 'SKU-PAN-CER', 'Honey Oat Crunchy Cereal', 'Packaged', 4.79, 400),
(8, 'SKU-BEV-ORJ', '100% Pulp Free Orange Juice', 'Produce', 4.99, 250);

-- 4. Inventory
INSERT INTO inventory (product_id, warehouse_id, quantity) VALUES
(1, 'east', 420),
(2, 'east', 1200),
(3, 'west', 850),
(4, 'west', 320),
(5, 'central', 2400),
(6, 'central', 110),
(7, 'south', 3100),
(8, 'south', 0);

-- 5. Orders
INSERT INTO orders (id, customer_name, order_date, status, destination_address, warehouse_id, total_value) VALUES
('G-8812', 'Whole Foods Market NY', '2026-06-16', 'Pending', '72 Logistics Ave, Secaucus, NJ', 'east', 1131.30),
('G-8813', 'Kroger Supply Center', '2026-06-16', 'Packing', '105 Industrial Pkwy, Cleveland, OH', 'central', 4321.00),
('G-8814', 'Trader Joe\'s CA', '2026-06-15', 'Shipped', '500 Foothill Blvd, Pasadena, CA', 'west', 1873.50),
('G-8815', 'Target Logistics South', '2026-06-14', 'Delivered', '800 Peachtree St, Atlanta, GA', 'south', 3832.00);

-- 6. Order Items
INSERT INTO order_items (order_id, product_id, quantity, price) VALUES
('G-8812', 1, 250, 1.89),
('G-8812', 2, 120, 5.49),
('G-8813', 5, 400, 8.99),
('G-8813', 6, 50, 14.50),
('G-8814', 3, 300, 4.25),
('G-8814', 4, 150, 3.99),
('G-8815', 7, 800, 4.79);

-- 7. Deliveries
INSERT INTO deliveries (id, order_id, carrier_name, tracking_number, dispatch_time, estimated_delivery, actual_delivery, delivery_status) VALUES
(1, 'G-8812', 'UPS Ground', '1Z999AA10123456784', NULL, '2026-06-18 17:00:00', NULL, 'Scheduled'),
(2, 'G-8813', 'FedEx FMCG', '459123456789', NULL, '2026-06-18 12:00:00', NULL, 'Scheduled'),
(3, 'G-8814', 'DHL Logistics', 'DHL88124911', '2026-06-15 18:00:00', '2026-06-17 14:00:00', NULL, 'In Transit'),
(4, 'G-8815', 'Private Fleet', 'GN-TRK-9922', '2026-06-14 14:20:00', '2026-06-15 11:00:00', '2026-06-15 10:45:00', 'Delivered');

-- 8. Reports
INSERT INTO reports (id, report_name, report_type, compiled_by_user_id, filters_applied, summary_metrics) VALUES
(1, 'East Coast Sales Audit Q2', 'Sales Channel', 1, 
 '{"timeframe": "90d", "region": "east"}', 
 '{"total_sales_value": 450000, "rows_audited": 24845, "growth_pct": 1.8}'),
(2, 'Turnover Velocity Breakdown June', 'Inventory Turnover', 4, 
 '{"timeframe": "30d", "region": "all"}', 
 '{"bakery_rotation_days": 3.1, "grains_rotation_days": 30.1, "total_rows_monitored": 8120}');

-- 9. Audit Logs
INSERT INTO audit_logs (id, user_id, action_type, table_name, record_id, action_description, ip_address) VALUES
(1, 1, 'LOGIN', 'users', '1', 'User admin logged in securely from operational console.', '192.168.1.50'),
(2, 2, 'DEFRAGMENT_SPACE', 'warehouses', 'east', 'Defragmentation layout realigned US-East Hub floor compaction. Capacity set from 87% to 82%.', '192.168.2.11'),
(3, 4, 'GENERATE_REPORT', 'reports', '2', 'Auditor completed compilation of monthly Inventory Turnover report.', '10.0.0.125');
