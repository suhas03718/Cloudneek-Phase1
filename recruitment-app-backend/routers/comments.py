# in routers/comments.py
from fastapi import APIRouter, Depends
from typing import List
from models import Comment, CommentCreate
from .candidates import get_db_connection # Reuse the db connection
import psycopg2
from psycopg2.extras import RealDictCursor
from services.security import get_current_user

router = APIRouter()

# --- Endpoint to add a comment to a candidate ---
@router.post("/api/candidates/{candidate_id}/comments", response_model=Comment, status_code=201)
def create_comment_for_candidate(candidate_id: int, comment: CommentCreate, db=Depends(get_db_connection)):
    with db.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            """
            INSERT INTO comments (candidate_id, comment_text)
            VALUES (%s, %s)
            RETURNING *
            """,
            (candidate_id, comment.comment_text)
        )
        new_comment = cursor.fetchone()
        db.commit()
    return new_comment

# --- Endpoint to get all comments for a candidate ---
@router.get("/api/candidates/{candidate_id}/comments", response_model=List[Comment])
def get_comments_for_candidate(candidate_id: int, db=Depends(get_db_connection)):
    with db.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            "SELECT * FROM comments WHERE candidate_id = %s ORDER BY created_at DESC",
            (candidate_id,)
        )
        comments = cursor.fetchall()
    return comments