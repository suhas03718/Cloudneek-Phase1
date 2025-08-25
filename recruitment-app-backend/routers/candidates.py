# in recruitment-app-backend/routers/candidates.py

# --- Import necessary libraries and modules ---
from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
import psycopg2
from psycopg2.extras import RealDictCursor
import os

# Import the Pydantic model
from models import Candidate

# --- Initialize the FastAPI Router ---
router = APIRouter()

# --- Database Connection Dependency (No changes here) ---
def get_db_connection():
    try:
        conn = psycopg2.connect(
            dbname=os.getenv("DB_NAME"),
            user=os.getenv("DB_USER"),
            password=os.getenv("DB_PASSWORD"),
            host=os.getenv("DB_HOST"),
            port=os.getenv("DB_PORT")
        )
        yield conn
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database connection error: {e}")
    finally:
        if 'conn' in locals() and not conn.closed:
            conn.close()

# ===================================================================
# --- NEW: DATABASE LOGIC FUNCTIONS ---
# These functions contain ONLY the database query logic.
# They are now separate and easily mockable for testing.
# ===================================================================

def get_candidates_from_db(db_conn, page: int, size: int):
    """Fetches a paginated list of candidates from the database."""
    offset = (page - 1) * size
    with db_conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute("SELECT * FROM Candidates ORDER BY created_at DESC LIMIT %s OFFSET %s", (size, offset))
        return cursor.fetchall()

def get_candidate_by_id_from_db(db_conn, candidate_id: int):
    """Fetches a single candidate by their ID from the database."""
    with db_conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute("SELECT * FROM Candidates WHERE id = %s", (candidate_id,))
        return cursor.fetchone()

def search_candidates_in_db(db_conn, query_term: str):
    """Searches for candidates by name or skill in the database."""
    query = "SELECT * FROM Candidates WHERE name ILIKE %s OR skills::jsonb ? %s"
    params = (f"%{query_term}%", query_term)
    with db_conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(query, params)
        return cursor.fetchall()

# ===================================================================
# --- API ENDPOINTS (ROUTERS) ---
# These functions now only handle HTTP logic and call the database functions.
# They are much cleaner and easier to read.
# ===================================================================

@router.get("/api/candidates/", response_model=List[Candidate], summary="List all candidates")
def list_candidates(page: int = 1, size: int = 20, db=Depends(get_db_connection)):
    if page < 1 or size < 1:
        raise HTTPException(status_code=400, detail="Page and size must be positive integers.")
    
    candidates = get_candidates_from_db(db, page, size)
    return candidates

@router.get("/api/candidates/{candidate_id}", response_model=Candidate, summary="Fetch a single candidate")
def get_candidate(candidate_id: int, db=Depends(get_db_connection)):
    try:
        candidate = get_candidate_by_id_from_db(db, candidate_id)
        if not candidate:
            # This is the correct 404 error we want to raise
            raise HTTPException(status_code=404, detail="Candidate not found")
        return candidate
    except HTTPException as http_exc:
        # This first 'except' block catches our 404 error...
        # ...and re-raises it so FastAPI can handle it correctly.
        raise http_exc
    except Exception as e:
        # This second 'except' block catches any OTHER unexpected errors
        # and correctly returns a 500 status code.
        raise HTTPException(status_code=500, detail=f"An unexpected error occurred: {str(e)}")

@router.get("/api/candidates/search/", response_model=List[Candidate], summary="Search for candidates")
def search_candidates(q: Optional[str] = None, db=Depends(get_db_connection)):
    if not q:
        return []
    
    candidates = search_candidates_in_db(db, q)
    return candidates