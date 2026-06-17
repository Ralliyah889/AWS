from flask import Blueprint, request, jsonify
from app.models import db, Product, Inventory, Warehouse
from app.routes.auth import token_required

products_bp = Blueprint('products', __name__)

# --- PRODUCT CRUD API ---

@products_bp.route('/products', methods=['GET'])
def get_products():
    q = request.args.get('q', '').lower().strip()
    category = request.args.get('category', 'ALL')
    
    query = Product.query
    if category != 'ALL':
        query = query.filter_by(category=category)
        
    products = query.all()
    
    if q:
        products = [p for p in products if q in p.name.lower() or q in p.sku.lower()]
        
    return jsonify([p.to_json() for p in products]), 200

@products_bp.route('/products/<int:id>', methods=['GET'])
def get_product(id):
    product = Product.query.get(id)
    if not product:
        return jsonify({'message': 'Product not found.'}), 404
    return jsonify(product.to_json()), 200

@products_bp.route('/products', methods=['POST'])
@token_required
def create_product(current_user):
    data = request.get_json() or {}
    name = data.get('name')
    sku = data.get('sku')
    category = data.get('category')
    price = data.get('price')
    
    if not all([name, sku, category, price]):
        return jsonify({'message': 'Missing required fields (name, sku, category, price).'}), 400
        
    # Check duplicate SKU
    if Product.query.filter_by(sku=sku).first():
        return jsonify({'message': f'Product with SKU {sku} already exists.'}), 409
        
    try:
        new_product = Product(name=name, sku=sku.upper(), category=category, price=price)
        db.session.add(new_product)
        db.session.commit()
        
        # Link product to all warehouses with 0 initial stock by default
        warehouses = Warehouse.query.all()
        for wh in warehouses:
            inv = Inventory(product_id=new_product.id, warehouse_id=wh.id, stock=0)
            db.session.add(inv)
        db.session.commit()
        
        return jsonify({
            'message': 'Product registered successfully.',
            'product': new_product.to_json()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500

@products_bp.route('/products/<int:id>', methods=['PUT'])
@token_required
def update_product(current_user, id):
    product = Product.query.get(id)
    if not product:
        return jsonify({'message': 'Product not found.'}), 404
        
    data = request.get_json() or {}
    sku = data.get('sku')
    
    # Check duplicate SKU if it's changing
    if sku and sku.upper() != product.sku:
        if Product.query.filter_by(sku=sku.upper()).first():
            return jsonify({'message': f'SKU {sku} is already assigned to another product.'}), 409
            
    try:
        product.name = data.get('name', product.name)
        product.sku = sku.upper() if sku else product.sku
        product.category = data.get('category', product.category)
        product.price = data.get('price', product.price)
        db.session.commit()
        
        return jsonify({
            'message': 'Product details updated.',
            'product': product.to_json()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500

@products_bp.route('/products/<int:id>', methods=['DELETE'])
@token_required
def delete_product(current_user, id):
    product = Product.query.get(id)
    if not product:
        return jsonify({'message': 'Product not found.'}), 404
        
    try:
        # Cascade deletes will clean up related Inventory entries
        db.session.delete(product)
        db.session.commit()
        return jsonify({'message': f'Product retired and deleted successfully.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500


# --- INVENTORY REGISTRY & STOCK ADJUSTMENT API ---

@products_bp.route('/inventory', methods=['GET'])
def get_inventory():
    q = request.args.get('q', '').lower().strip()
    category = request.args.get('category', 'ALL')
    stock_filter = request.args.get('stock', 'ALL') # ALL, LOW, OUT, GOOD
    
    query = Inventory.query.join(Product)
    if category != 'ALL':
        query = query.filter(Product.category == category)
        
    items = query.all()
    
    # Apply search & status filters
    filtered_items = []
    for item in items:
        prod = item.product
        if not prod:
            continue
            
        # Search filter match
        if q and q not in prod.name.lower() and q not in prod.sku.lower():
            continue
            
        # Stock range filter match
        if stock_filter == 'LOW' and (item.stock == 0 or item.stock >= 500):
            continue
        elif stock_filter == 'OUT' and item.stock > 0:
            continue
        elif stock_filter == 'GOOD' and item.stock < 500:
            continue
            
        filtered_items.append(item.to_json())
        
    return jsonify(filtered_items), 200

@products_bp.route('/inventory/adjust', methods=['POST'])
@token_required
def adjust_stock(current_user):
    data = request.get_json() or {}
    product_id = data.get('product_id')
    warehouse_id = data.get('warehouse_id')
    action = data.get('action') # 'add' or 'sub'
    amount = data.get('amount', 100)
    
    if not all([product_id, warehouse_id, action]):
        return jsonify({'message': 'Missing fields (product_id, warehouse_id, action).'}), 400
        
    inv = Inventory.query.filter_by(product_id=product_id, warehouse_id=warehouse_id).first()
    if not inv:
        # Create record if not found
        wh = Warehouse.query.get(warehouse_id)
        prod = Product.query.get(product_id)
        if not wh or not prod:
            return jsonify({'message': 'Invalid Product ID or Warehouse ID.'}), 400
        inv = Inventory(product_id=product_id, warehouse_id=warehouse_id, stock=0)
        db.session.add(inv)
        
    try:
        if action == 'add':
            inv.stock += amount
        elif action == 'sub':
            inv.stock = max(0, inv.stock - amount)
        else:
            return jsonify({'message': 'Action must be "add" or "sub".'}), 400
            
        db.session.commit()
        return jsonify({
            'message': 'Stock units adjusted successfully.',
            'inventory': inv.to_json()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
