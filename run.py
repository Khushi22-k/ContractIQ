from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from backend.db import db
from backend.auth import auth_bp
import os
app = Flask(__name__)

# Database Config
app.config["SQLALCHEMY_DATABASE_URI"] = "postgresql://postgres:1234@localhost:5432/contractiq"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# JWT Secret Key (VERY IMPORTANT)
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY")

# Enable CORS
CORS(app, resources={r"/*": {"origins": "http://localhost:5173"}})

# Init DB
db.init_app(app)

# Init JWT
jwt = JWTManager(app)

# Register Blueprint
app.register_blueprint(auth_bp, url_prefix="/auth")

with app.app_context():
    db.create_all()

if __name__ == "__main__":
    app.run(debug=True)