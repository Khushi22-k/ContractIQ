import os
import logging
import traceback
import ollama
from dotenv import load_dotenv
from openai import OpenAI
from sqlalchemy import text
from sqlalchemy.orm import Session

# ---------------- LOAD ENV ----------------
load_dotenv()

# ---------------- CONFIG ----------------
EMBED_MODEL = "nomic-embed-text"
OPENAI_MODEL = "gpt-4o-mini"
TOP_K = 5

logging.basicConfig(level=logging.INFO)

# Initialize OpenAI client once
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
if not OPENAI_API_KEY:
    raise ValueError("OPENAI_API_KEY not set in environment.")

openai_client = OpenAI(api_key=OPENAI_API_KEY)


# =========================================================
# STEP 1: QUERY EMBEDDING (OLLAMA)
# =========================================================
def get_query_embedding(query: str) -> list:
    try:
        response = ollama.embeddings(
            model=EMBED_MODEL,
            prompt=query
        )

        embedding = response.get("embedding")

        if not embedding:
            raise ValueError("Embedding response empty.")

        return embedding

    except Exception as e:
        logging.error("Embedding generation failed.")
        logging.error(traceback.format_exc())
        raise


# =========================================================
# STEP 2: VECTOR SEARCH (PGVECTOR)
# =========================================================
def search_similar_chunks(
    session: Session,
    contract_id: str,
    query_embedding: list,
    top_k: int = TOP_K
):
    try:
        if not contract_id:
            raise ValueError("contract_id required.")

        query_embedding_str = "[" + ",".join(map(str, query_embedding)) + "]"

        sql = text("""
            SELECT id, chunk_text
            FROM contract_chunks
            WHERE contract_id = :contract_id
            ORDER BY embedding <=> CAST(:query_embedding AS vector)
            LIMIT :top_k
        """)

        result = session.execute(
            sql,
            {
                "contract_id": contract_id,
                "query_embedding": query_embedding_str,
                "top_k": top_k
            }
        ).fetchall()

        return result

    except Exception:
        logging.error("Vector search failed.")
        logging.error(traceback.format_exc())
        raise


# =========================================================
# STEP 3: GENERATE ANSWER (OPENAI)
# =========================================================
def generate_answer(query: str, chunks: list) -> str:

    if not chunks:
        return "No relevant information found in the contract."

    try:
        context = "\n\n".join([row.chunk_text for row in chunks])

        system_prompt = """
You are a professional legal AI assistant.

Rules:
- Answer ONLY using the provided contract context.
- Do NOT add outside knowledge.
- If answer is not present, say exactly: "Not found in contract."
- Be precise, clear, and professional.
"""

        user_prompt = f"""
Context:
{context}

Question:
{query}
"""

        response = openai_client.chat.completions.create(
            model=OPENAI_MODEL,
            messages=[
                {"role": "system", "content": system_prompt.strip()},
                {"role": "user", "content": user_prompt.strip()}
            ],
            temperature=0.2,
        )

        answer = response.choices[0].message.content

        if not answer:
            raise ValueError("OpenAI returned empty response.")

        return answer.strip()

    except Exception:
        logging.error("OpenAI LLM generation failed.")
        logging.error(traceback.format_exc())
        raise


# =========================================================
# MAIN RAG PIPELINE
# =========================================================
def query_vector_database(
    session: Session,
    contract_id: str,
    user_query: str
) -> str:
    try:
        logging.info("Creating query embedding...")
        query_embedding = get_query_embedding(user_query)

        logging.info("Searching similar chunks...")
        chunks = search_similar_chunks(
            session=session,
            contract_id=contract_id,
            query_embedding=query_embedding
        )

        logging.info("Generating OpenAI response...")
        answer = generate_answer(user_query, chunks)

        return answer

    except Exception:
        logging.error("RAG pipeline failed.")
        logging.error(traceback.format_exc())
        raise