import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'grocerynow-enterprise-secret-key-88912')
    JWT_SECRET = os.environ.get('JWT_SECRET', 'grocerynow-jwt-signing-secret-77221')
    
    # Database configuration
    # Default: MySQL with PyMySQL driver
    # Fallback: SQLite database (grocerynow.db) if running in test/sandbox conditions
    DB_USER = os.environ.get('DB_USER', 'root')
    DB_PASSWORD = os.environ.get('DB_PASSWORD', 'password')
    DB_HOST = os.environ.get('DB_HOST', 'localhost')
    DB_NAME = os.environ.get('DB_NAME', 'grocerynow')
    
    MYSQL_URI = f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}/{DB_NAME}"
    
    # Auto fallback check
    USE_SQLITE = os.environ.get('USE_SQLITE', 'false').lower() == 'true'
    
    if USE_SQLITE:
        SQLALCHEMY_DATABASE_URI = 'sqlite:///grocerynow.db'
    else:
        SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL', MYSQL_URI)
        
    SQLALCHEMY_TRACK_MODIFICATIONS = False
