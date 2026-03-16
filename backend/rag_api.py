from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import uuid
import psycopg2
from pgvector.psycopg2 import register_vector
import ollama
from pypdf import PdfReader
from docx import Document

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# PostgreSQL connection
DB_CONFIG = {
    "host": "localhost",
    "database": "contractiq",
    "user": "postgres",
    "password": "1234",
    "port": 5432
}

def get_db_connection():
    conn = psycopg2.connect(**DB_CONFIG)
    register_vector(conn)
    return conn

def extract_text(file_path, file_type):
    if file_type == "pdf":
        reader = PdfReader(file_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return text

    elif file_type == "docx":
        doc = Document(file_path)
        return "\n".join([p.text for p in doc.paragraphs])

    return ""

def chunk_text(text, chunk_size=800, overlap=100):
    words = text.split()
    chunks = []
    start = 0

    while start < len(words):
        end = start + chunk_size
        chunk = " ".join(words[start:end])
        chunks.append(chunk)
        start += chunk_size - overlap

    return chunks

def embed_text(text):
    response = ollama.embeddings(model="nomic-embed-text", prompt=text)
    return response["embedding"]


def similarity_search(contract_id, query, top_k=5):
    query_embedding = embed_text(query)

    conn = get_db_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT chunk_text
        FROM contract_chunks
        WHERE contract_id = %s
        ORDER BY embedding <-> %s
        LIMIT %s;
    """, (contract_id, query_embedding, top_k))

    results = cur.fetchall()
    cur.close()
    conn.close()

    return [r[0] for r in results]

def ollama_generate(prompt):
    response = ollama.chat(
        model="llama3",
        messages=[{"role": "user", "content": prompt}]
    )
    return response["message"]["content"]



@app.route("/contract_summary", methods=["POST"])
def contract_summary():
    data = request.json
    contract_id = data.get("contract_id")

    chunks = similarity_search(contract_id, "summarize the contract", top_k=8)
    context = "\n\n".join(chunks)

    prompt = f"""
    You are a legal contract assistant.
    Summarize the contract in simple English.

    CONTRACT CONTENT:
    {context}
    """

    summary = ollama_generate(prompt)
    return jsonify({"summary": summary})


@app.route("/contract_analysis", methods=["POST"])
def contract_analysis():
    data = request.json
    contract_id = data.get("contract_id")

    chunks = similarity_search(contract_id, "important clauses, risks, termination, payment", top_k=10)
    context = "\n\n".join(chunks)

    prompt = f"""
    Analyze the contract and return:
    1. Clauses (bullet points)
    2. Risks (bullet points)
    3. Suggestions to improve

    CONTRACT:
    {context}
    """

    analysis = ollama_generate(prompt)
    return jsonify({"analysis": analysis})


@app.route("/chat", methods=["POST"])
def chat():
    data = request.json
    contract_id = data.get("contract_id")
    question = data.get("question")

    chunks = similarity_search(contract_id, question, top_k=5)
    context = "\n\n".join(chunks)

    prompt = f"""
    You are a contract assistant.
    Answer ONLY using the contract content.

    CONTRACT CONTEXT:
    {context}

    USER QUESTION:
    {question}
    """

    answer = ollama_generate(prompt)

    return jsonify({"answer": answer})


if __name__ == "__main__":
    app.run(debug=True)