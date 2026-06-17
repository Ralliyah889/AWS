import datetime
import random
from flask import Blueprint, request, jsonify
from app.models import db, Order, OrderItem, Product, Inventory, Warehouse
from app.routes.auth import token_required

orders_bp = Blueprint('orders', __name__)

@orders_bp.route('/orders', methods=['GET'])
def get_orders():
    q = request.args.get('q', '').lower().strip()
    status = request.args.get('status', 'ALL')
    
    query = Order.query
    if status != 'ALL':
        query = query.filter_by(status=status)
        
    orders = query.all()
    
    # Filter search by Order ID or Customer Name
    if q:
        orders = [o for o in orders if q in o.id.lower() or q in o.customer.lower()]
        
    return jsonify([o.to_json() for o in orders]), 200

@orders_bp.route('/orders/<id>', methods=['GET'])
def get_order(id):
    order = Order.query.get(id)
    if not order:
        return jsonify({'message': 'Order not found.'}), 404
    return jsonify(order.to_json()), 200

@orders_bp.route('/orders', methods=['POST'])
@token_required
def create_order(current_user):
    data = request.get_json() or {}
    customer = data.get('customer')
    destination = data.get('destination')
    warehouse_id = data.get('warehouse_id')
    items_data = data.get('items', []) # Expects list of: {"product_id": X, "quantity": Y}
    
    if not all([customer, destination, warehouse_id, items_data]):
        return jsonify({'message': 'Missing fields (customer, destination, warehouse_id, and items are required).'}), 400
        
    wh = Warehouse.query.get(warehouse_id)
    if not wh:
        return jsonify({'message': f'Warehouse ID {warehouse_id} not found.'}), 400
        
    # Generate unique sequence identifier G-XXXX
    orders_count = Order.query.count()
    new_id = f"G-{8812 + orders_count}"
    
    while Order.query.get(new_id):
        new_id = f"G-{random.randint(10000, 99999)}"
        
    try:
        new_order = Order(
            id=new_id, customer=customer, date=datetime.date.today(),
            status='Pending', destination=destination, warehouse_id=warehouse_id
        )
        db.session.add(new_order)
        
        # Verify inventory and add order lines
        for it in items_data:
            prod_id = it.get('product_id')
            qty = it.get('quantity', 0)
            
            if qty <= 0:
                return jsonify({'message': 'Quantity must be greater than zero.'}), 400
                
            prod = Product.query.get(prod_id)
            if not prod:
                return jsonify({'message': f'Product ID {prod_id} does not exist.'}), 400
                
            # Check warehouse safety stock levels
            inv = Inventory.query.filter_by(product_id=prod_id, warehouse_id=warehouse_id).first()
            if not inv or inv.stock < qty:
                available = inv.stock if inv else 0
                return jsonify({
                    'message': f'Insufficient stock for "{prod.name}". Requested: {qty}, Available in {wh.name}: {available}'
                }), 400
                
            # Reserve stock
            inv.stock -= qty
            
            # Create order details line
            item_line = OrderItem(
                order_id=new_id, product_id=prod_id, quantity=qty, price=prod.price
            )
            db.session.add(item_line)
            
        db.session.commit()
        return jsonify({
            'message': 'Order registered and dispatched successfully.',
            'order': new_order.to_json()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to generate order: {str(e)}'}), 500

@orders_bp.route('/orders/<id>/advance', methods=['POST'])
@token_required
def advance_order(current_user, id):
    order = Order.query.get(id)
    if not order:
        return jsonify({'message': 'Order not found.'}), 404
        
    if order.status == 'Delivered':
        return jsonify({'message': 'Order is already marked as Delivered.'}), 400
    if order.status == 'Cancelled':
        return jsonify({'message': 'Cannot advance status of a cancelled order.'}), 400
        
    sequence = ['Pending', 'Packing', 'Shipped', 'Delivered']
    try:
        idx = sequence.index(order.status)
        next_status = sequence[idx + 1]
        order.status = next_status
        db.session.commit()
        return jsonify({
            'message': f'Order milestone updated to: {next_status}.',
            'order': order.to_json()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500

@orders_bp.route('/orders/<id>/cancel', methods=['POST'])
@token_required
def cancel_order(current_user, id):
    order = Order.query.get(id)
    if not order:
        return jsonify({'message': 'Order not found.'}), 404
        
    if order.status == 'Cancelled':
        return jsonify({'message': 'Order is already cancelled.'}), 400
    if order.status == 'Delivered':
        return jsonify({'message': 'Delivered orders cannot be cancelled.'}), 400
        
    try:
        order.status = 'Cancelled'
        
        # Return reserved stock levels back to warehouse storage
        for item in order.items:
            inv = Inventory.query.filter_by(product_id=item.product_id, warehouse_id=order.warehouse_id).first()
            if inv:
                inv.stock += item.quantity
                
        db.session.commit()
        return jsonify({
            'message': 'Order successfully cancelled. Reserved stocks restored.',
            'order': order.to_json()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500
