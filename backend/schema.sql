-- GroceryNow MySQL Database Schema & Seeding Script

CREATE DATABASE IF NOT EXISTS grocerynow;
USE grocerynow;

-- 1. Users table (admin credentials: admin / admin123)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'Operator',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Prehashed bcrypt string for 'admin123'
INSERT IGNORE INTO users (id, username, password_hash, role) VALUES 
(1, 'admin', '$2b$12$R9h/lIPsI3C6yGBj6c4.E.c.rXjR0M1J/aVfX36eB58fT7e3.2.S.', 'Administrator');

-- 2. Warehouses table
CREATE TABLE IF NOT EXISTS warehouses (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    capacity INT DEFAULT 0,
    temp INT DEFAULT 4,
    humidity INT DEFAULT 60,
    active_trucks INT DEFAULT 0
) ENGINE=InnoDB;

INSERT IGNORE INTO warehouses (id, name, location, capacity, temp, humidity, active_trucks) VALUES
('east', 'US-East Logistics Hub', 'New Jersey, NJ', 82, 4, 62, 5),
('west', 'US-West Logistics Hub', 'Oakland, CA', 48, 5, 58, 3),
('central', 'US-Central Depot', 'Chicago, IL', 94, 2, 65, 8),
('south', 'US-South Hub', 'Dallas, TX', 61, 6, 55, 4);

-- 3. Products table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT IGNORE INTO products (id, name, sku, category, price) VALUES
(1, 'Fresh Organic Bananas', 'SKU-ORG-BAN', 'Produce', 1.89),
(2, 'Greek Yogurt Strawberry 6pk', 'SKU-DAI-YOG', 'Dairy', 5.49),
(3, 'Artisanal Sourdough Loaf', 'SKU-BAK-SOU', 'Bakery', 4.25),
(4, 'Organic Unsweetened Almond Milk', 'SKU-DAI-ALM', 'Dairy', 3.99),
(5, 'Premium Frozen Thin Crust Pizza', 'SKU-FRO-PIZ', 'Frozen', 8.99),
(6, 'Extra Virgin Olive Oil 1L', 'SKU-PAN-OIL', 'Packaged', 14.50),
(7, 'Honey Oat Crunchy Cereal', 'SKU-PAN-CER', 'Packaged', 4.79),
(8, '100% Pulp Free Orange Juice', 'SKU-BEV-ORJ', 'Produce', 4.99);

-- 4. Inventory table (stock registry per warehouse)
CREATE TABLE IF NOT EXISTS inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    warehouse_id VARCHAR(50) NOT NULL,
    stock INT DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE,
    UNIQUE KEY uq_prod_warehouse (product_id, warehouse_id)
) ENGINE=InnoDB;

INSERT IGNORE INTO inventory (product_id, warehouse_id, stock) VALUES
(1, 'east', 420),
(2, 'east', 1200),
(3, 'west', 850),
(4, 'west', 320),
(5, 'central', 2400),
(6, 'central', 110),
(7, 'south', 3100),
(8, 'south', 0);

-- 5. Orders table
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(50) PRIMARY KEY,
    customer VARCHAR(255) NOT NULL,
    date DATE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    destination VARCHAR(255) NOT NULL,
    warehouse_id VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

INSERT IGNORE INTO orders (id, customer, date, status, destination, warehouse_id) VALUES
('G-8812', 'Whole Foods Market NY', '2026-06-16', 'Pending', '72 Logistics Ave, Secaucus, NJ', 'east'),
('G-8813', 'Kroger Supply Center', '2026-06-16', 'Packing', '105 Industrial Pkwy, Cleveland, OH', 'central'),
('G-8814', 'Trader Joe\'s CA', '2026-06-15', 'Shipped', '500 Foothill Blvd, Pasadena, CA', 'west'),
('G-8815', 'Target Logistics South', '2026-06-14', 'Delivered', '800 Peachtree St, Atlanta, GA', 'south');

-- 6. Order items table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(50) NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

INSERT IGNORE INTO order_items (order_id, product_id, quantity, price) VALUES
('G-8812', 1, 250, 1.89),
('G-8812', 2, 120, 5.49),
('G-8813', 5, 400, 8.99),
('G-8813', 6, 50, 14.50),
('G-8814', 3, 300, 4.25),
('G-8814', 4, 150, 3.99),
('G-8815', 7, 800, 4.79);
