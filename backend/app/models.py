import bcrypt
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(255), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(50), default='Operator')
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())

    def set_password(self, password):
        # Hash password and decode bytes to utf-8 string for DB storage
        hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        self.password_hash = hashed.decode('utf-8')

    def check_password(self, password):
        try:
            return bcrypt.checkpw(password.encode('utf-8'), self.password_hash.encode('utf-8'))
        except Exception:
            return False

    def to_json(self):
        return {
            'id': self.id,
            'username': self.username,
            'role': self.role,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S') if self.created_at else None
        }


class Product(db.Model):
    __tablename__ = 'products'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    sku = db.Column(db.String(100), unique=True, nullable=False)
    category = db.Column(db.String(100), nullable=False)
    price = db.Column(db.Numeric(10, 2), nullable=False)
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())
    
    # Cascade deletes to inventory items when a product is retired
    inventories = db.relationship('Inventory', backref='product', cascade='all, delete-orphan')

    def to_json(self):
        return {
            'id': self.id,
            'name': self.name,
            'sku': self.sku,
            'category': self.category,
            'price': float(self.price),
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S') if self.created_at else None
        }


class Warehouse(db.Model):
    __tablename__ = 'warehouses'
    
    id = db.Column(db.String(50), primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    location = db.Column(db.String(255), nullable=False)
    capacity = db.Column(db.Integer, default=0)
    temp = db.Column(db.Integer, default=4)
    humidity = db.Column(db.Integer, default=60)
    active_trucks = db.Column(db.Integer, default=0)
    
    inventories = db.relationship('Inventory', backref='warehouse', cascade='all, delete-orphan')

    def to_json(self):
        return {
            'id': self.id,
            'name': self.name,
            'location': self.location,
            'capacity': self.capacity,
            'temp': self.temp,
            'humidity': self.humidity,
            'active_trucks': self.active_trucks
        }


class Inventory(db.Model):
    __tablename__ = 'inventory'
    
    id = db.Column(db.Integer, primary_key=True)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id', ondelete='CASCADE'), nullable=False)
    warehouse_id = db.Column(db.String(50), db.ForeignKey('warehouses.id', ondelete='CASCADE'), nullable=False)
    stock = db.Column(db.Integer, default=0)
    
    __table_args__ = (
        db.UniqueConstraint('product_id', 'warehouse_id', name='uq_prod_warehouse'),
    )

    def to_json(self):
        return {
            'id': self.id,
            'product_id': self.product_id,
            'product_name': self.product.name if self.product else None,
            'product_sku': self.product.sku if self.product else None,
            'category': self.product.category if self.product else None,
            'price': float(self.product.price) if self.product else 0.0,
            'warehouse_id': self.warehouse_id,
            'warehouse_name': self.warehouse.name if self.warehouse else None,
            'stock': self.stock
        }


class Order(db.Model):
    __tablename__ = 'orders'
    
    id = db.Column(db.String(50), primary_key=True)
    customer = db.Column(db.String(255), nullable=False)
    date = db.Column(db.Date, nullable=False)
    status = db.Column(db.String(50), nullable=False, default='Pending')
    destination = db.Column(db.String(255), nullable=False)
    warehouse_id = db.Column(db.String(50), db.ForeignKey('warehouses.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())
    
    items = db.relationship('OrderItem', backref='order', cascade='all, delete-orphan')
    warehouse = db.relationship('Warehouse')

    def to_json(self):
        items_list = [item.to_json() for item in self.items]
        total_val = sum(item['quantity'] * item['price'] for item in items_list)
        
        # Timeline builds dynamically from current state
        # In actual system, timeline events are tracked in a separate table, but we compile it
        # to match our frontend schema structure
        timeline = [
            {'title': 'Order Confirmed', 'time': self.created_at.strftime('%b %d, %Y %H:%M') if self.created_at else '', 'completed': True},
            {'title': 'Inventory Locked', 'time': self.created_at.strftime('%b %d, %Y %H:%M') if self.created_at else '', 'completed': True},
            {'title': 'Packing Manifest Generated', 'time': '', 'completed': False},
            {'title': 'Dispatched from Gate', 'time': '', 'completed': False},
            {'title': 'Delivered to Dock', 'time': '', 'completed': False}
        ]
        
        # Advance completed times for mock visibility
        if self.status in ['Packing', 'Shipped', 'Delivered']:
            timeline[2]['completed'] = True
            timeline[2]['time'] = self.created_at.strftime('%b %d, %Y %H:%M')
        if self.status in ['Shipped', 'Delivered']:
            timeline[3]['completed'] = True
            timeline[3]['time'] = self.created_at.strftime('%b %d, %Y %H:%M')
        if self.status == 'Delivered':
            timeline[4]['completed'] = True
            timeline[4]['time'] = self.created_at.strftime('%b %d, %Y %H:%M')
        if self.status == 'Cancelled':
            for step in timeline:
                if not step['completed']:
                    step['time'] = 'Cancelled'
            
        return {
            'id': self.id,
            'customer': self.customer,
            'date': self.date.strftime('%Y-%m-%d') if self.date else None,
            'status': self.status,
            'destination': self.destination,
            'warehouse_id': self.warehouse_id,
            'warehouse_name': self.warehouse.name if self.warehouse else None,
            'items': items_list,
            'total_value': total_val,
            'timeline': timeline
        }


class OrderItem(db.Model):
    __tablename__ = 'order_items'
    
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.String(50), db.ForeignKey('orders.id', ondelete='CASCADE'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    price = db.Column(db.Numeric(10, 2), nullable=False)
    
    product = db.relationship('Product')

    def to_json(self):
        return {
            'id': self.id,
            'product_id': self.product_id,
            'name': self.product.name if self.product else None,
            'sku': self.product.sku if self.product else None,
            'quantity': self.quantity,
            'price': float(self.price)
        }
