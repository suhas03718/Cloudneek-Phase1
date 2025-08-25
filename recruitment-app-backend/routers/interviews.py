# in routers/interviews.py
from fastapi import APIRouter, Depends, HTTPException
from typing import List
from models import Interview, InterviewCreate
from .candidates import get_db_connection
from psycopg2.extras import RealDictCursor

router = APIRouter()

# --- Endpoint to schedule a new interview ---
@router.post(
    "/api/interviews/",
    response_model=Interview,
    status_code=201,
    summary="Schedule a new interview"
)
def schedule_interview(interview: InterviewCreate, db=Depends(get_db_connection)):
    """Schedule a new interview for a job application."""
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                """
                INSERT INTO interviews (job_application_id, interview_type, scheduled_at)
                VALUES (%s, %s, %s)
                RETURNING *
                """,
                (interview.job_application_id, interview.interview_type, interview.scheduled_at)
            )
            new_interview = cursor.fetchone()
            db.commit()
        return new_interview
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error scheduling interview")

# --- Endpoint to get all interviews for a specific job application ---
@router.get(
    "/api/applications/{application_id}/interviews",
    response_model=List[Interview],
    summary="Get all interviews for a specific application"
)
def get_interviews_for_application(application_id: int, db=Depends(get_db_connection)):
    """Fetch all interviews linked to a specific job application."""
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                "SELECT * FROM interviews WHERE job_application_id = %s ORDER BY scheduled_at DESC",
                (application_id,)
            )
            interviews = cursor.fetchall()
        return interviews
    except Exception:
        raise HTTPException(status_code=500, detail="Error fetching interviews")

# --- Endpoint to get all interviews ---
@router.get(
    "/api/interviews/",
    response_model=List[Interview],
    summary="Get all interviews"
)
def get_all_interviews(db=Depends(get_db_connection)):
    """Fetch all scheduled interviews."""
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute("SELECT * FROM interviews ORDER BY scheduled_at DESC")
            interviews = cursor.fetchall()
        return interviews
    except Exception:
        raise HTTPException(status_code=500, detail="Error fetching interviews")
