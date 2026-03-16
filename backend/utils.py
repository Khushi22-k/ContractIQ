import fitz  # PyMuPDF
import docx
import hashlib
import tiktoken
import json
import os
import requests

OLLAMA_URL = "http://localhost:11434/api/embeddings"
MODEL_NAME = "nomic-embed-text"   # best embedding model


# ------------------- FILE HASH -------------------
def generate_checksum(file_bytes):
    return hashlib.sha256(file_bytes).hexdigest()


# ------------------- PDF TEXT EXTRACTION -------------------
from pypdf import PdfReader

def extract_pdf_text(file_path):
    reader = PdfReader(file_path)

    pages_text = []
    full_text = ""

    for i, page in enumerate(reader.pages):
        text = page.extract_text() or ""
        pages_text.append({"page_number": i + 1, "text": text})
        full_text += text + "\n"

    return full_text.strip(), pages_text, len(reader.pages)

# ------------------- DOCX TEXT EXTRACTION -------------------
def extract_docx_text(file_path):
    doc = docx.Document(file_path)

    full_text = ""
    for para in doc.paragraphs:
        full_text += para.text + "\n"

    return full_text.strip(), [{"page_number": 1, "text": full_text.strip()}], 1


# ------------------- TOKEN COUNT -------------------
def count_tokens(text, model="text-embedding-3-small"):
    encoding = tiktoken.encoding_for_model(model)
    return len(encoding.encode(text))


# ------------------- CHUNKING FUNCTION -------------------
def chunk_text(text, chunk_size=500, overlap=100):
    words = text.split()
    chunks = []

    start = 0
    chunk_index = 0

    while start < len(words):
        end = start + chunk_size
        chunk_words = words[start:end]
        chunk = " ".join(chunk_words)

        chunks.append({
            "chunk_index": chunk_index,
            "chunk_text": chunk
        })

        chunk_index += 1
        start += chunk_size - overlap

    return chunks


# ------------------- EMBEDDING GENERATION -------------------
def generate_embedding(text):
    payload = {
        "model": MODEL_NAME,
        "prompt": text
    }

    response = requests.post(OLLAMA_URL, json=payload)

    if response.status_code != 200:
        raise Exception(f"Ollama error: {response.text}")

    result = response.json()
    return result["embedding"]