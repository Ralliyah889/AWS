from flask import Blueprint, request, jsonify
from app.models import db, Warehouse
from app.routes.auth import token_required

warehouses_bp = Blueprint('warehouses', __name__)

@warehouses_bp.route('/warehouses', methods=['GET'])
def get_warehouses():
    whs = Warehouse.query.all()
    return jsonify([w.to_json() for w in whs]), 200

@warehouses_bp.route('/warehouses/<id>', methods=['GET'])
def get_warehouse(id):
    wh = Warehouse.query.get(id)
    if not wh:
        return jsonify({'message': 'Warehouse hub not found.'}), 404
    return jsonify(wh.to_json()), 200

@warehouses_bp.route('/warehouses', methods=['POST'])
@token_required
def create_warehouse(current_user):
    data = request.get_json() or {}
    id = data.get('id', '').lower().strip()
    name = data.get('name')
    location = data.get('location')
    capacity = data.get('capacity', 0)
    temp = data.get('temp', 4)
    humidity = data.get('humidity', 60)
    active_trucks = data.get('active_trucks', 0)
    
    if not id or not name or not location:
        return jsonify({'message': 'Missing fields (id, name, location are required).'}), 400
        
    if Warehouse.query.get(id):
        return jsonify({'message': f'Warehouse with ID {id} is already registered.'}), 409
        
    try:
        new_wh = Warehouse(
            id=id, name=name, location=location, capacity=capacity, 
            temp=temp, humidity=humidity, active_trucks=active_trucks
        )
        db.session.add(new_wh)
        db.session.commit()
        return jsonify({
            'message': 'Warehouse hub registered successfully.',
            'warehouse': new_wh.to_json()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500

@warehouses_bp.route('/warehouses/<id>', methods=['PUT'])
@token_required
def update_warehouse(current_user, id):
    wh = Warehouse.query.get(id)
    if not wh:
        return jsonify({'message': 'Warehouse hub not found.'}), 404
        
    data = request.get_json() or {}
    try:
        wh.name = data.get('name', wh.name)
        wh.location = data.get('location', wh.location)
        wh.capacity = data.get('capacity', wh.capacity)
        wh.temp = data.get('temp', wh.temp)
        wh.humidity = data.get('humidity', wh.humidity)
        wh.active_trucks = data.get('active_trucks', wh.active_trucks)
        db.session.commit()
        return jsonify({
            'message': 'Warehouse telemetry updated.',
            'warehouse': wh.to_json()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500

@warehouses_bp.route('/warehouses/<id>', methods=['DELETE'])
@token_required
def delete_warehouse(current_user, id):
    wh = Warehouse.query.get(id)
    if not wh:
        return jsonify({'message': 'Warehouse hub not found.'}), 404
        
    try:
        db.session.delete(wh)
        db.session.commit()
        return jsonify({'message': 'Warehouse hub retired and deleted successfully.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Database error: {str(e)}'}), 500

# --- SIMULATED SPACE DEFRAGMENTATION TRIGGER ---

@warehouses_bp.route('/warehouses/<id>/defragment', methods=['POST'])
@token_required
def defragment_warehouse(current_user, id):
    wh = Warehouse.query.get(id)
    if not wh:
        return jsonify({'message': 'Warehouse hub not found.'}), 404
        
    try:
        # Compact capacity occupancy percentage by 5%
        wh.capacity = max(20, wh.capacity - 5)
        db.session.commit()
        return jsonify({
            'message': f'Floor layout realignment complete at {wh.name}. Compaction freed 5% floor space.',
            'warehouse': wh.to_json()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Optimization fail: {str(e)}'}), 500
