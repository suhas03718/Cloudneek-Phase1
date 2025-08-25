# in services/parser.py
import json
import base64
import os
from io import BytesIO
import requests
from typing import Dict, Any
from docx import Document
from dotenv import load_dotenv

# Import the database function we will use for testing
from .database import store_in_postgresql

# --- Load Environment Variables ---
load_dotenv()

def get_gemini_api_key():
    return os.getenv("GEMINI_API_KEY", "REPLACE_ME")

# --- Helper functions for reading files ---
def read_docx_bytes(data: bytes) -> str:
    # ... (this function's code remains the same)
    doc = Document(BytesIO(data))
    parts = []
    for p in doc.paragraphs:
        t = p.text.strip()
        if t: parts.append(t)
    return "\n".join(parts).strip()

# --- Functions for interacting with the AI Model ---
def _get_parsing_prompt() -> str:
    # ... (this function's code remains the same)
    return (
        "You are a professional resume parser. Extract key information and return ONLY a valid JSON object:\n"
        "{\n"
        '  "name": "Full Name", "email": "Email Address", "phone": "Phone Number", "linkedin": "LinkedIn Profile URL",\n'
        '  "summary": "Professional Summary", "skills": ["Skill 1", "Skill 2"],\n'
        '  "employment_history": [{"job_title": "Job Title", "employer": "Employer", "start_date": "Start", "end_date": "End", "description": "Desc"}],\n'
        '  "education": [{"degree": "Degree", "institute": "Institute", "start_date": "Start", "end_date": "End"}],\n'
        '  "certifications": ["Cert 1", "Cert 2"]\n'
        "}\n"
        'If a field is missing, use "N/A" or an empty list. Return valid JSON only.'
    )

def _call_gemini_api(parts: list) -> Dict[str, Any]:
    # ... (this function's code remains the same)
    api_key = get_gemini_api_key()
    if not api_key or api_key == "REPLACE_ME":
        raise RuntimeError("Gemini API key missing. Set GEMINI_API_KEY in .env")

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key={api_key}"
    payload = {"contents": [{"role": "user", "parts": parts}], "generationConfig": {"responseMimeType": "application/json"}}
    headers = {"Content-Type": "application/json"}
    resp = requests.post(url, json=payload, headers=headers, timeout=60)
    resp.raise_for_status()
    data = resp.json()
    try:
        json_text = data["candidates"][0]["content"]["parts"][0]["text"]
        return json.loads(json_text)
    except Exception as e:
        raise Exception(f"Unexpected response from Gemini: {e}. Raw: {json.dumps(data)[:800]}")

# --- Main Parsing Function ---
def parse_resume_from_bytes(file_bytes: bytes, file_name: str) -> Dict[str, Any]:
    """
    Parses a resume from in-memory bytes into a structured dictionary.
    Supports PDF and DOCX files.
    """
    if not file_bytes:
        raise ValueError("Empty file_bytes provided for parsing.")

    ext = os.path.splitext(file_name)[1].lower()
    parts = [{"text": _get_parsing_prompt()}]

    if ext == ".pdf":
        base64_pdf = base64.b64encode(file_bytes).decode("utf-8")
        parts.append({"inlineData": {"mimeType": "application/pdf", "data": base64_pdf}})
    elif ext == ".docx":
        text = read_docx_bytes(file_bytes)
        if not text: raise ValueError(f"No text extracted from {file_name}")
        parts.append({"text": text})
    else:
        raise ValueError(f"Unsupported file type: {ext}. Only .pdf and .docx are supported.")

    return _call_gemini_api(parts)

# --- Main block for direct testing ---
if __name__ == "__main__":
    test_file_path = r"C:\Users\DELL\OneDrive\Desktop\CloudNeek-MobileApp\Chinmayee.N.Holla_Resume.pdf" # Make sure this file exists for testing
    print(f"🔍 Testing parser with: {test_file_path}\n")
    try:
        with open(test_file_path, "rb") as f:
            file_bytes = f.read()
        
        parsed_data = parse_resume_from_bytes(file_bytes, file_name=test_file_path)
        print("✅ Parsing successful!")
        print(json.dumps(parsed_data, indent=2))

        print("\n💾 Testing database storage...")
        store_in_postgresql(parsed_data)

    except Exception as e:
        print(f"❌ An error occurred during testing: {e}")