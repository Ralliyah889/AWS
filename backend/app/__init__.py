import os
from flask import Flask
from flask_cors import CORS
from config import Config
from app.models import db, User, Warehouse, Product, Inventory, Order, OrderItem

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)
    
    # Enable CORS for frontend API requests
    CORS(app)
    
    # Initialize Database
    db.init_app(app)
    
    # Register API Blueprints
    from app.routes.auth import auth_bp
    from app.routes.products import products_bp
    from app.routes.warehouses import warehouses_bp
    from app.routes.orders import orders_bp
    from app.routes.analytics import analytics_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(products_bp, url_prefix='/api')
    app.register_blueprint(warehouses_bp, url_prefix='/api')
    app.register_blueprint(orders_bp, url_prefix='/api')
    app.register_blueprint(analytics_bp, url_prefix='/api')
    
    # Create tables and auto-seed if they are empty
    with app.app_context():
        db.create_all()
        seed_database_if_empty()
        
    return app

def seed_database_if_empty():
    # Only seed if no users are registered
    if User.query.first() is not None:
        return
        
    print("Database is empty. Initiating autoseeding of FMCG logistics parameters...")
    
    # 1. Seed admin user
    admin = User(username='admin', role='Administrator')
    admin.set_password('admin123')
    db.session.add(admin)
    
    # 2. Seed Warehouses
    warehouses = [
        Warehouse(id='east', name='US-East Logistics Hub', location='New Jersey, NJ', capacity=82, temp=4, humidity=62, active_trucks=5),
        Warehouse(id='west', name='US-West Logistics Hub', location='Oakland, CA', capacity=48, temp=5, humidity=58, active_trucks=3),
        Warehouse(id='central', name='US-Central Depot', location='Chicago, IL', capacity=94, temp=2, humidity=65, active_trucks=8),
        Warehouse(id='south', name='US-South Hub', location='Dallas, TX', capacity=61, temp=6, humidity=55, active_trucks=4)
    ]
    for wh in warehouses:
        db.session.add(wh)
        
    # 3. Seed Products
    products = [
        Product(id=1, name='Fresh Organic Bananas', sku='SKU-ORG-BAN', category='Produce', price=1.89),
        Product(id=2, name='Greek Yogurt Strawberry 6pk', sku='SKU-DAI-YOG', category='Dairy', price=5.49),
        Product(id=3, name='Artisanal Sourdough Loaf', sku='SKU-BAK-SOU', category='Bakery', price=4.25),
        Product(id=4, name='Organic Unsweetened Almond Milk', sku='SKU-DAI-ALM', category='Dairy', price=3.99),
        Product(id=5, name='Premium Frozen Thin Crust Pizza', sku='SKU-FRO-PIZ', category='Frozen', price=8.99),
        Product(id=6, name='Extra Virgin Olive Oil 1L', sku='SKU-PAN-OIL', category='Packaged', price=14.50),
        Product(id=7, name='Honey Oat Crunchy Cereal', sku='SKU-PAN-CER', category='Packaged', price=4.79),
        Product(id=8, name='100% Pulp Free Orange Juice', sku='SKU-BEV-ORJ', category='Produce', price=4.99)
    ]
    for prod in products:
        db.session.add(prod)
        
    # Save base entities to enable foreign keys
    db.session.commit()
    
    # 4. Seed Inventory stock associations
    inventories = [
        Inventory(product_id=1, warehouse_id='east', stock=420),
        Inventory(product_id=2, warehouse_id='east', stock=1200),
        Inventory(product_id=3, warehouse_id='west', stock=850),
        Inventory(product_id=4, warehouse_id='west', stock=320),
        Inventory(product_id=5, warehouse_id='central', stock=2400),
        Inventory(product_id=6, warehouse_id='central', stock=110),
        Inventory(product_id=7, warehouse_id='south', stock=3100),
        Inventory(product_id=8, warehouse_id='south', stock=0)
    ]
    for inv in inventories:
        db.session.add(inv)
        
    # 5. Seed Orders & OrderItems
    import datetime
    orders = [
        Order(id='G-8812', customer='Whole Foods Market NY', date=datetime.date(2026, 6, 16), status='Pending', destination='72 Logistics Ave, Secaucus, NJ', warehouse_id='east'),
        Order(id='G-8813', customer='Kroger Supply Center', date=datetime.date(2026, 6, 16), status='Packing', destination='105 Industrial Pkwy, Cleveland, OH', warehouse_id='central'),
        Order(id='G-8814', customer='Trader Joe\'s CA', date=datetime.date(2026, 6, 15), status='Shipped', destination='500 Foothill Blvd, Pasadena, CA', warehouse_id='west'),
        Order(id='G-8815', customer='Target Logistics South', date=datetime.date(2026, 6, 14), status='Delivered', destination='800 Peachtree St, Atlanta, GA', warehouse_id='south')
    ]
    for o in orders:
        db.session.add(o)
    db.session.commit()
        
    order_items = [
        OrderItem(order_id='G-8812', product_id=1, quantity=250, price=1.89),
        OrderItem(order_id='G-8812', product_id=2, quantity=120, price=5.49),
        OrderItem(order_id='G-8813', product_id=5, quantity=400, price=8.99),
        OrderItem(order_id='G-8813', product_id=6, quantity=50, price=14.50),
        OrderItem(order_id='G-8814', product_id=3, quantity=300, price=4.25),
        OrderItem(order_id='G-8814', product_id=4, quantity=150, price=3.99),
        OrderItem(order_id='G-8815', product_id=7, quantity=800, price=4.79)
    ]
    for oi in order_items:
        db.session.add(oi)
        
    db.session.commit()
    print("Database autoseeding complete. 8 FMCG products, 4 Hubs, and 4 baseline orders configured.")
