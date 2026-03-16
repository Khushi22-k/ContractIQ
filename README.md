# ContractIQ - AI-Powered Contract Evaluator

ContractIQ is an AI-powered contract analyzer that helps users understand contracts easily, detect risks, and get company intelligence.

## Features

- Upload contracts (PDF, DOCX, TXT)
- AI-generated summary in simple English
- Clause breakdown and categorization
- Risk analysis with red flags
- Company credibility check
- Q&A chatbot for contract queries

## Setup

### Backend

1. Navigate to backend directory: `cd backend`
2. Create virtual environment: `python -m venv venv`
3. Activate venv: `venv\Scripts\activate` (Windows)
4. Install dependencies: `pip install -r requirements.txt`
5. Set OpenAI API key: `export OPENAI_API_KEY=your_key`
6. Run: `python app.py`

### Frontend

1. Navigate to frontend directory: `cd frontend`
2. Install dependencies: `npm install`
3. Run: `npm start`

## Usage

1. Upload a contract file.
2. View AI analysis: summary, clauses, risks, company info.
3. Ask questions via chat.

## Disclaimer

This tool provides informational insights only and is not a substitute for professional legal advice.

## Tech Stack

- Backend: Python Flask, OpenAI GPT
- Frontend: React
- Libraries: PyPDF2, python-docx, BeautifulSoup
