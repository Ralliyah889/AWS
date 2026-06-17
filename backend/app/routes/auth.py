import jwt
import datetime
from functools import wraps
from flask import Blueprint, request, jsonify, current_app
from app.models import db, User

auth_bp = Blueprint('auth', __name__)

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        # Check Authorization Header format: "Bearer <token>"
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith('Bearer '):
                token = auth_header.split(' ')[1]
                
        if not token:
            return jsonify({'message': 'Access token is missing!'}), 401
            
        try:
            data = jwt.decode(token, current_app.config['JWT_SECRET'], algorithms=['HS256'])
            current_user = User.query.get(data['user_id'])
            if not current_user:
                return jsonify({'message': 'User record not found in system!'}), 401
        except jwt.ExpiredSignatureError:
            return jsonify({'message': 'Access token has expired!'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'message': 'Invalid access token!'}), 401
            
        # Pass verified current user as first argument to route function
        return f(current_user, *args, **kwargs)
    return decorated

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    username = data.get('username')
    password = data.get('password')
    role = data.get('role', 'Operator')
    
    if not username or not password:
        return jsonify({'message': 'Username and password parameters are required.'}), 400
        
    # Check if duplicate exists
    if User.query.filter_by(username=username).first():
        return jsonify({'message': 'Username already registered.'}), 409
        
    try:
        new_user = User(username=username, role=role)
        new_user.set_password(password)
        db.session.add(new_user)
        db.session.commit()
        return jsonify({
            'message': 'Account registered successfully.',
            'user': new_user.to_json()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Failed to create account: {str(e)}'}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'message': 'Username and password fields are required.'}), 400
        
    user = User.query.filter_by(username=username).first()
    
    if not user or not user.check_password(password):
        return jsonify({'message': 'Invalid username or password.'}), 401
        
    # Generate JWT payload active for 24 hours
    token = jwt.encode({
        'user_id': user.id,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }, current_app.config['JWT_SECRET'], algorithm='HS256')
    
    return jsonify({
        'message': 'Authentication successful.',
        'token': token,
        'user': user.to_json()
    }), 200

@auth_bp.route('/profile', methods=['GET'])
@token_required
def profile(current_user):
    return jsonify({'user': current_user.to_json()}), 200
