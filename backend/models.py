import uuid
from backend.db import db
from pgvector.sqlalchemy import Vector
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email = db.Column(db.String(200), unique=True)
    name = db.Column(db.String(100), unique=True)
    password_hash = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password, password)

class Contract(db.Model):
    __tablename__ = 'contracts'
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False)
    contract_name = db.Column(db.String(255))
    file_name = db.Column(db.String(255), nullable=False)
    file_type = db.Column(db.String(50))
    file_size = db.Column(db.BigInteger)
    pages_count = db.Column(db.Integer)
    language = db.Column(db.String(50))
    checksum = db.Column(db.String(255), unique=True)
    contract_text = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    processing_status = db.Column(db.String(50), default="pending")
    
    pages = db.relationship('ContractPage', backref='contract', cascade="all, delete-orphan", lazy=True)
    chunks = db.relationship('ContractChunk', backref='contract', cascade="all, delete-orphan", lazy=True)
    chats = db.relationship('ContractChatHistory', backref='contract', cascade="all, delete-orphan", lazy=True)

class ContractPage(db.Model):
    __tablename__ = 'contract_pages'
    id = db.Column(db.Integer, primary_key=True)
    contract_id = db.Column(db.String(36), db.ForeignKey('contracts.id'), nullable=False)
    page_number = db.Column(db.Integer, nullable=False)
    page_text = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class ContractChunk(db.Model):
    __tablename__ = 'contract_chunks'

    id = db.Column(db.Integer, primary_key=True)

    contract_id = db.Column(db.String(36), db.ForeignKey('contracts.id'), nullable=False)
    chunk_index = db.Column(db.Integer, nullable=False)
    chunk_text = db.Column(db.Text, nullable=False)
    page_start = db.Column(db.Integer)
    page_end = db.Column(db.Integer)
    section_title = db.Column(db.String(255))
    token_count = db.Column(db.Integer)
    embedding = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class ContractChatHistory(db.Model):
    __tablename__ = 'contract_chat_history'
    id = db.Column(db.Integer, primary_key=True)
    contract_id = db.Column(db.String(36), db.ForeignKey('contracts.id'), nullable=False)
    user_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False)
    question = db.Column(db.Text, nullable=False)
    answer = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
