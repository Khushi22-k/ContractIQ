from flask import jsonify
from flask import Blueprint, request
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, create_refresh_token
from flask_jwt_extended import jwt_required, get_jwt_identity
from . import db
from .contract_rag import query_vector_database
import openai
from .contract_ai import generate_contract_summary,extract_text_from_file
import os, uuid , json , requests, threading
from .rag_api import UPLOAD_FOLDER, extract_text, chunk_text
from docx import Document
from datetime import datetime
from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
from .utils import generate_checksum, extract_pdf_text, extract_docx_text, count_tokens, chunk_text, generate_embedding
from .models import Contract, ContractPage, ContractChunk ,User
auth_bp = Blueprint("auth", __name__,url_prefix='/auth')
UPLOAD_FOLDER = "uploads"

DB_CONFIG = {
    "dbname": "contractiq",
    "user": "postgres",
    "password": "1234",
    "host": "localhost",
    "port": "5432"
}

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

ALLOWED_EXTENSIONS = {"pdf", "docx"}


def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

# ------------------ SUMMARY OF CONTRACT API ------------------

@auth_bp.route("/generate_ai", methods=["POST"])
@jwt_required()
def generate_ai():
    try:
        data = request.json
        contract_id = data.get("contract_id")
        user_prompt = data.get("prompt", "")

        if not contract_id:
            return jsonify({"error": "contract_id required"}), 400

        # Fetch contract from DB
        contract = Contract.query.get(contract_id)
        if not contract:
            return jsonify({"error": "Contract not found"}), 404

        # Check if user owns the contract
        user_id = get_jwt_identity()
        if contract.user_id != user_id:
            return jsonify({"error": "Unauthorized"}), 403

        contract_text = contract.contract_text

        # Send to LLM
        output = generate_contract_summary(contract_text, user_prompt)

        return jsonify({"summary": output})

    except Exception as e:
        return jsonify({"error": str(e)}), 500
OLLAMA_URL = "http://localhost:11434/api/embeddings"
OLLAMA_MODEL = "nomic-embed-text"  # or your embedding model

def generate_embedding_batch(text_list):
    embeddings = []

    for text in text_list:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": OLLAMA_MODEL,
                "prompt": text
            }
        )

        if response.status_code != 200:
            raise Exception(f"Ollama embedding failed: {response.text}")

        embeddings.append(response.json()["embedding"])

    return embeddings

def process_contract_embeddings(contract_id, contract_text):
    try:
        print(f"Starting embedding process for contract {contract_id}")

        chunks = chunk_text(contract_text, chunk_size=500, overlap=100)

        chunk_objects = []
        chunk_texts = [chunk["chunk_text"] for chunk in chunks]

        # 🔥 If your embedding provider supports batch embedding
        embeddings = generate_embedding_batch(chunk_texts)
        # If not, fallback to single embedding inside loop

        for i, chunk in enumerate(chunks):
            chunk_obj = ContractChunk(
                contract_id=contract_id,
                chunk_index=chunk["chunk_index"],
                chunk_text=chunk["chunk_text"],
                page_start=None,
                page_end=None,
                section_title=None,
                token_count=count_tokens(chunk["chunk_text"]),
                embedding=json.dumps(embeddings[i]),
                created_at=datetime.utcnow()
            )
            chunk_objects.append(chunk_obj)

        db.session.bulk_save_objects(chunk_objects)
        db.session.commit()

        # ✅ Mark contract as completed
        contract = Contract.query.get(contract_id)
        
        db.session.commit()

        print(f"Embedding completed for contract {contract_id}")

    except Exception as e:
        print(f"Embedding failed for contract {contract_id}: {e}")
        db.session.rollback()

        contract = Contract.query.get(contract_id)
        if contract:
            contract.processing_status = "failed"
            db.session.commit()

@auth_bp.route("/upload_contract", methods=["POST"])
@jwt_required()
def upload_contract():
    try:
        user_id = get_jwt_identity()
        contract_name = request.form.get("contract_name", "Untitled Contract")

        if "file" not in request.files:
            return jsonify({"error": "No file uploaded"}), 400

        file = request.files["file"]

        if file.filename == "":
            return jsonify({"error": "No selected file"}), 400

        if not allowed_file(file.filename):
            return jsonify({"error": "Only PDF and DOCX files allowed"}), 400

        filename = secure_filename(file.filename)
        file_path = os.path.join(UPLOAD_FOLDER, filename)

        file_bytes = file.read()
        file.seek(0)

        checksum = generate_checksum(file_bytes)
        file.save(file_path)

        file_type = filename.rsplit(".", 1)[1].lower()
        file_size = os.path.getsize(file_path)

        # -------- Extract Text --------
        if file_type == "pdf":
            contract_text, pages_text, pages_count = extract_pdf_text(file_path)
        else:
            contract_text, pages_text, pages_count = extract_docx_text(file_path)

        if not contract_text.strip():
            return jsonify({"error": "No text extracted"}), 400

        # -------- Check Duplicate --------
        existing = Contract.query.filter_by(checksum=checksum).first()
        if existing:
            return jsonify({
                "message": "Contract already uploaded",
                "contract_id": existing.id
            }), 200

        # -------- Save Contract --------
        new_contract = Contract(
            user_id=user_id,
            contract_name=contract_name,
            file_name=filename,
            file_type=file_type,
            file_size=file_size,
            pages_count=pages_count,
            language="en",
            checksum=checksum,
            contract_text=contract_text,
            created_at=datetime.utcnow()
        )

        db.session.add(new_contract)
        db.session.commit()

        contract_id = new_contract.id

        # -------- Save Pages (Bulk) --------
        page_objects = [
            ContractPage(
                contract_id=contract_id,
                page_number=page["page_number"],
                page_text=page["text"]
            )
            for page in pages_text
        ]

        db.session.bulk_save_objects(page_objects)
        db.session.commit()

        # -------- Start Background Embedding --------
        thread = threading.Thread(
            target=process_contract_embeddings,
            args=(contract_id, contract_text)
        )
        thread.start()

        return jsonify({
            "message": "Contract uploaded successfully. Processing started.",
            "contract_id": contract_id,
            "pages_saved": pages_count,
            "status": "processing"
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@auth_bp.route("/contract_status/<int:contract_id>", methods=["GET"])
@jwt_required()
def contract_status(contract_id):
    contract = Contract.query.get(contract_id)

    if not contract:
        return jsonify({"error": "Contract not found"}), 404

    return jsonify({
        "contract_id": contract_id,
        "status": contract.processing_status
    }), 200
@auth_bp.route("/register",methods=['POST', 'OPTIONS'])
#validating the user
def register():
    if request.method == "OPTIONS":
        return jsonify({"msg": "CORS OK"}), 200
    username=request.json.get("username",None)
    email=request.json.get("email",None)
    password=request.json.get("password",None)
    if not all([username, email, password]):
        return jsonify({"msg": "All fields are required"}), 400

    existing = User.query.filter(
        (User.name == username) |
        (User.email == email) 
    ).first()
    if existing:
        return jsonify({"msg": "User already exists"}), 400

    user = User(name=username, email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    

    return jsonify({"msg": "User registered successfully"}), 201


#login
@auth_bp.route('/login',methods=['POST'])
def signin():
    data = request.get_json()
    email = data.get("email")
    password = data.get("password")

    # 1️⃣ fetch user from database
    user = User.query.filter_by(email=email).first()

    if not user:
        return jsonify({"message": "User not found"}), 401

    # 2️⃣ verify hashed password


    if not check_password_hash(user.password_hash, password):
        return jsonify({"message": "Invalid password"}), 401


    # 3️⃣ generate token
    access_token = create_access_token(identity=str(user.id))
    refresh_token=create_refresh_token(identity=str(user.id))


    return jsonify({
        "message": "Login successful",
        "access_token": access_token,
        "refresh_token": refresh_token,
        "name": user.name,
        "email":user.email

      })

#--------------- CHAT RESPINSE API ------------------

@auth_bp.route("/chatresponse", methods=["POST"])
@jwt_required()
def chat_response():
    try:
        data = request.json
        contract_id = data.get("contract_id")
        user_query = data.get("question")

        if not contract_id or not user_query:
            return jsonify({"error": "Missing contract_id or message"}), 400

        answer = query_vector_database(
            session=db.session,
            contract_id=contract_id,
            user_query=user_query
        )

        return jsonify({
            "response": answer
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


#--------------- MY DOCUMENTS API ------------------

@auth_bp.route("/my_document", methods=["GET"])
@jwt_required()
def get_my_documents():
    try:
        user_id = get_jwt_identity()
        
        # Fetch all contracts for the current user
        contracts = Contract.query.filter_by(user_id=user_id).all()
        
        documents = [
            {
                "contract_id": contract.id,
                "contract_name": contract.contract_name or contract.file_name
            }
            for contract in contracts
        ]
        print(documents)
        return jsonify({
            "documents": documents
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500
