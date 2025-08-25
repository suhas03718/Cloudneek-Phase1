from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
import psycopg2
from psycopg2.extras import RealDictCursor
import os
from fastapi import HTTPException

# Import the new Job model and the existing database connection function
from models import Job, JobApplication, Candidate 
from .candidates import get_db_connection 

# Initialize the router
router = APIRouter()


# --- API Endpoint to List All Jobs with Pagination ---
@router.get(
    "/api/jobs/", 
    response_model=List[Job], 
    summary="List all jobs with pagination"
)
def list_jobs(page: int = 1, size: int = 20, db=Depends(get_db_connection)):
    """
    Retrieves a paginated list of all job requisitions from the database.
    """
    if page < 1 or size < 1:
        raise HTTPException(status_code=400, detail="Page and size must be positive integers.")
    
    offset = (page - 1) * size
    
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute("SELECT * FROM Jobs ORDER BY created_at DESC LIMIT %s OFFSET %s", (size, offset))
            jobs = cursor.fetchall()
        return jobs
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    
    
# --- API Endpoints ---
@router.post("/api/jobs/", response_model=Job, status_code=201, summary="Create a new job requisition")
def create_job(job: Job, db=Depends(get_db_connection)):
    """
    Creates a new job entry in the database.
    - The request body must match the `Job` Pydantic model.
    - `status_code=201` sets the HTTP status for a successful creation.
    - `response_model=Job` ensures the returned data is in the correct format.
    """
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            # SQL query to insert the new job data into the 'Jobs' table.
            # RETURNING * tells PostgreSQL to return the entire new row after insertion.
            cursor.execute(
                """
                INSERT INTO Jobs (title, department, location, status, job_description)
                VALUES (%s, %s, %s, %s, %s)
                RETURNING *
                """,
                (job.title, job.department, job.location, job.status, job.job_description)
            )
            new_job = cursor.fetchone()
            db.commit() # Commit the transaction to save the changes
        return new_job
    except Exception as e:
        db.rollback() # Roll back the transaction in case of an error
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    

# --- API Endpoint to Fetch a Single Job by ID ---
@router.get("/api/jobs/{job_id}", response_model=Job, summary="Fetch a single job")
def get_job(job_id: int, db=Depends(get_db_connection)):
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute("SELECT * FROM Jobs WHERE id = %s", (job_id,))
            job = cursor.fetchone()
        
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")
            
        return job
    except HTTPException:
        raise   # <-- Let FastAPI handle HTTPExceptions normally
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    
# --- API Endpoint to Update a Job ---
@router.put("/api/jobs/{job_id}", response_model=Job, summary="Update an existing job")
def update_job(job_id: int, job: Job, db=Depends(get_db_connection)):
    """
    Updates the details of a specific job requisition.
    """
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            # SQL query to update the row that matches the given job_id.
            # RETURNING * sends back the updated row.
            cursor.execute(
                """
                UPDATE Jobs
                SET title = %s, department = %s, location = %s, status = %s, job_description = %s
                WHERE id = %s
                RETURNING *
                """,
                (job.title, job.department, job.location, job.status, job.job_description, job_id)
            )
            updated_job = cursor.fetchone()
            db.commit()

        if not updated_job:
            raise HTTPException(status_code=404, detail="Job not found")
            
        return updated_job
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    
# --- API Endpoint to Link a Candidate to a Job ---
@router.post("/api/jobs/{job_id}/candidates/{candidate_id}", response_model=JobApplication, status_code=201, summary="Assign a candidate to a job")
def apply_candidate_to_job(job_id: int, candidate_id: int, db=Depends(get_db_connection)):
    """
    Creates an entry in the Job_Applications table, linking a candidate to a job.
    """
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            # SQL query to insert the new link into the 'Job_Applications' table.
            cursor.execute(
                """
                INSERT INTO Job_Applications (job_id, candidate_id)
                VALUES (%s, %s)
                RETURNING *
                """,
                (job_id, candidate_id)
            )
            new_application = cursor.fetchone()
            db.commit()
        return new_application
    except psycopg2.IntegrityError:
        # This error occurs if the candidate is already linked to the job (due to the UNIQUE constraint)
        db.rollback()
        raise HTTPException(status_code=409, detail="This candidate has already been assigned to this job.")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    
# --- CORRECT API Endpoint to List All Candidates for a Specific Job ---
# This version correctly returns the job_application_id
@router.get("/api/jobs/{job_id}/candidates/", response_model=List[dict], summary="List all applicants for a job")
def get_applicants_for_job(job_id: int, db=Depends(get_db_connection)):
    """
    Retrieves a list of all candidates who have been assigned to a specific job.
    """
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            # This query joins the Candidates and Job_Applications tables.
            cursor.execute(
                """
                SELECT c.*, ja.id AS job_application_id FROM Candidates c
                JOIN Job_Applications ja ON c.id = ja.candidate_id
                WHERE ja.job_id = %s
                """,
                (job_id,)
            )
            applicants = cursor.fetchall()
        return applicants
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    
# --- API Endpoint to remove a candidate from a job ---
@router.delete("/api/jobs/{job_id}/candidates/{candidate_id}", status_code=204, summary="Remove a candidate from a job")
def remove_candidate_from_job(job_id: int, candidate_id: int, db=Depends(get_db_connection)):
    """
    Deletes the link between a candidate and a job from the Job_Applications table.
    """
    try:
        with db.cursor() as cursor:
            cursor.execute(
                "DELETE FROM Job_Applications WHERE job_id = %s AND candidate_id = %s",
                (job_id, candidate_id)
            )
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Candidate not found for this job.")
            db.commit()
        return {}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    

# In routers/jobs.py
# Add this new endpoint to list all job applications
@router.get("/api/job_applications/", response_model=List[JobApplication], summary="List all job applications")
def list_job_applications(db=Depends(get_db_connection)):
    """
    Retrieves a list of all job applications.
    """
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute("SELECT * FROM Job_Applications ORDER BY applied_at DESC")
            applications = cursor.fetchall()
        return applications
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}") 


# In routers/jobs.py, replace the previous endpoint with this one.
# It returns the application ID, candidate name, and job title.
@router.get("/api/job_applications/detailed", summary="List all job applications with details")
def list_job_applications_detailed(db=Depends(get_db_connection)):
    """
    Retrieves a list of all job applications with associated job and candidate details.
    """
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute("""
                SELECT
                    ja.id,
                    ja.candidate_id,
                    ja.job_id,
                    c.name AS candidate_name,
                    j.title AS job_title
                FROM Job_Applications ja
                JOIN Candidates c ON ja.candidate_id = c.id
                JOIN Jobs j ON ja.job_id = j.id
                ORDER BY ja.applied_at DESC
            """)
            applications = cursor.fetchall()
        return applications
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")       