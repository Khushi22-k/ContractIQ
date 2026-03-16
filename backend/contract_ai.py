import openai
import os
import PyPDF2
from docx import Document
import io

openai.api_key = os.getenv("OPENAI_API_KEY")

def extract_text_from_file(file):
    filename = file.filename.lower()

    if filename.endswith(".pdf"):
        reader = PyPDF2.PdfReader(file)
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""
        return text

    elif filename.endswith(".docx"):
        doc = Document(file)
        return "\n".join([p.text for p in doc.paragraphs])

    else:
        raise ValueError("Unsupported file type")


def generate_contract_summary(contract_text, user_prompt=""):
    prompt = f"""
You are an expert Legal Contract Analyzer AI.

The user has uploaded a legal document (Contract / NDA / Offer Letter / Agreement).
Your job is to read the document carefully and generate a detailed summary in very simple English.

STRICT RULES:
- Only use information present in the document.
- If any clause is missing, write "Not Mentioned".
- Do not guess anything.
- Always mention page number or section name if possible.
- Output should be professional, structured, and easy to understand.

TASK:
Analyze the uploaded document and provide:

1. DOCUMENT OVERVIEW
- Document Type (NDA / Employment Contract / Internship Agreement / Service Agreement / etc.)
- Parties involved (Company Name, Employee/Intern/Client Name)
- Effective Date / Start Date
- End Date / Expiry Date
- Contract Duration / Time Period
- Location / Jurisdiction
- Governing Law

2. IMPORTANT CLAUSES SUMMARY (Write in bullet points)
Explain the document in simple English.

3. KEY CLAUSE EXTRACTION (Very Important)
Extract and explain the following clauses clearly:

A) Payment / Stipend / Salary Clause
B) Work Role / Responsibilities
C) Time Period Clause
D) Termination Clause
E) Bond / Payback / Penalty Clause
F) Confidentiality Clause (NDA clause)
G) Non-Compete Clause
H) Intellectual Property Clause
I) Leave Policy / Absence Clause
J) Training / Internship Policy
K) Benefits Clause
L) Dispute Resolution Clause
M) Breach / Legal Action Clause
N) Notice Clause

4. RISK ANALYSIS (Very Important)
List risks for the user.

5. RED FLAGS (Top 10)

6. FINAL RECOMMENDATION

7. SIMPLE SUMMARY (For Non-Lawyer)

DOCUMENT TEXT:
{contract_text}
"""

    response = openai.ChatCompletion.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "You are a professional legal contract assistant."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.3,
        max_tokens=2000
    )

    return response["choices"][0].message.content.strip()