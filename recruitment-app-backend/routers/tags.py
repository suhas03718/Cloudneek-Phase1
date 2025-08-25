from fastapi import APIRouter, Depends, HTTPException
from typing import List
from models import Tag, TagCreate
from .candidates import get_db_connection
import psycopg2
from psycopg2.extras import RealDictCursor
from services.security import get_current_user
router = APIRouter()

# --- Endpoint to create a new tag ---
@router.post("/api/tags/", response_model=Tag, status_code=201, summary="Create a new tag")
def create_tag(tag: TagCreate, db=Depends(get_db_connection)):
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                "INSERT INTO tags (name) VALUES (%s) RETURNING *",
                (tag.name,)
            )
            new_tag = cursor.fetchone()
            db.commit()
        return new_tag
    except psycopg2.IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail=f"Tag '{tag.name}' already exists.")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

# --- Endpoint to get all existing tags ---
@router.get("/api/tags/", response_model=List[Tag], summary="Get all tags")
def get_all_tags(db=Depends(get_db_connection),current_user: dict = Depends(get_current_user)):
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute("SELECT * FROM tags ORDER BY name")
            tags = cursor.fetchall()
        return tags
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

# --- Endpoint to assign a tag to a candidate ---
@router.post("/api/candidates/{candidate_id}/tags/{tag_id}", status_code=204, summary="Assign a tag to a candidate")
def assign_tag_to_candidate(candidate_id: int, tag_id: int, db=Depends(get_db_connection)):
    try:
        with db.cursor() as cursor:
            cursor.execute(
                "INSERT INTO candidate_tags (candidate_id, tag_id) VALUES (%s, %s)",
                (candidate_id, tag_id)
            )
            db.commit()
    except psycopg2.IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="This tag is already assigned to the candidate.")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

# --- Endpoint to get all tags for a specific candidate ---
@router.get("/api/candidates/{candidate_id}/tags", response_model=List[Tag], summary="Get all tags for a candidate")
def get_tags_for_candidate(candidate_id: int, db=Depends(get_db_connection)):
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                """
                SELECT t.* FROM tags t
                JOIN candidate_tags ct ON t.id = ct.tag_id
                WHERE ct.candidate_id = %s
                """,
                (candidate_id,)
            )
            tags = cursor.fetchall()
        return tags
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    
@router.get("/api/tags/detailed", summary="Get all tags with assigned candidates")
def get_detailed_tags(db=Depends(get_db_connection)):
    """
    Retrieves all tags and lists the candidates assigned to each.
    """
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            # First, get all unique tags
            cursor.execute("SELECT * FROM tags ORDER BY name")
            tags = cursor.fetchall()

            # For each tag, find all assigned candidates
            for tag in tags:
                cursor.execute(
                    """
                    SELECT c.id, c.name FROM Candidates c
                    JOIN candidate_tags ct ON c.id = ct.candidate_id
                    WHERE ct.tag_id = %s
                    ORDER BY c.name
                    """,
                    (tag['id'],)
                )
                tag['candidates'] = cursor.fetchall()
        return tags
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")    