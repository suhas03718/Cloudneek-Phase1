# in services/database.py
import psycopg2
import os
import json
from dotenv import load_dotenv
from typing import Dict, Any

# --- Load Environment Variables ---
load_dotenv()

# --- Database Configuration ---
DB_NAME = os.getenv("DB_NAME", "postgres")
DB_USER = os.getenv("DB_USER", "postgres.qndcyimpifuhwwnzrhnp")
DB_PASSWORD = os.getenv("DB_PASSWORD", "Aditya@140303")
DB_HOST = os.getenv("DB_HOST", "aws-0-ap-south-1.pooler.supabase.com")
DB_PORT = os.getenv("DB_PORT", "6543")

def store_in_postgresql(parsed_data: Dict[str, Any], drive_file_id: str = None):
    """
    Inserts or updates a candidate record in the 'Candidates' table.
    """
    conn = cursor = None
    email = parsed_data.get("email")
    if not email:
        print("❌ Skipping record: email is missing.")
        return

    try:
        conn = psycopg2.connect(
            dbname=DB_NAME, user=DB_USER, password=DB_PASSWORD, host=DB_HOST, port=DB_PORT
        )
        cursor = conn.cursor()
        
        cursor.execute(
            """
            INSERT INTO Candidates (name, email, phone, linkedin, summary, skills, employment_history, education, certifications, drive_file_id)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            ON CONFLICT (email) DO UPDATE SET
                name = EXCLUDED.name, phone = EXCLUDED.phone, linkedin = EXCLUDED.linkedin,
                summary = EXCLUDED.summary, skills = EXCLUDED.skills, employment_history = EXCLUDED.employment_history,
                education = EXCLUDED.education, certifications = EXCLUDED.certifications, drive_file_id = EXCLUDED.drive_file_id;
            """,
            (
                parsed_data.get("name"), email, parsed_data.get("phone"), parsed_data.get("linkedin"),
                parsed_data.get("summary"), json.dumps(parsed_data.get("skills", [])),
                json.dumps(parsed_data.get("employment_history", [])), json.dumps(parsed_data.get("education", [])),
                json.dumps(parsed_data.get("certifications", [])), drive_file_id,
            ),
        )
        conn.commit()
        print(f"✅ Successfully stored or updated: {parsed_data.get('name')} ({email})")

    except psycopg2.Error as e:
        if conn: conn.rollback()
        raise e
    finally:
        if cursor: cursor.close()
        if conn: conn.close()

def check_for_duplicate(email: str) -> bool:
    """
    Checks if a candidate with the given email already exists.
    """
    if not email: return False
    conn = cursor = None
    try:
        conn = psycopg2.connect(dbname=DB_NAME, user=DB_USER, password=DB_PASSWORD, host=DB_HOST, port=DB_PORT)
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM Candidates WHERE email = %s;", (email,))
        return (cursor.fetchone() or [0])[0] > 0
    except psycopg2.Error as e:
        print(f"❌ Database error while checking duplicate: {e}")
        return False
    finally:
        if cursor: cursor.close()
        if conn: conn.close()
        
def check_for_duplicate_by_drive_id(drive_id: str) -> bool:
    """Checks if a resume with the given Google Drive file ID already exists."""
    if not drive_id:
        return False
    conn = cursor = None
    try:
        conn = psycopg2.connect(
            dbname=DB_NAME, user=DB_USER, password=DB_PASSWORD, host=DB_HOST, port=DB_PORT
        )
        cursor = conn.cursor()
        cursor.execute("SELECT 1 FROM Candidates WHERE drive_file_id = %s LIMIT 1;", (drive_id,))
        exists = cursor.fetchone() is not None
        return exists
    except psycopg2.Error as e:
        print(f"❌ Database error while checking drive_id duplicate: {e}")
        return False # Fail safely, allowing a potential re-process later
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()