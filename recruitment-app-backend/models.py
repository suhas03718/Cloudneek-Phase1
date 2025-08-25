# in models.py
from pydantic import BaseModel, EmailStr, ConfigDict
from typing import List, Optional
from datetime import datetime

class Employment(BaseModel):
    """Defines the structure for a single employment history entry."""
    job_title: Optional[str] = "N/A"
    employer: Optional[str] = "N/A"
    start_date: Optional[str] = "N/A"
    end_date: Optional[str] = "N/A"
    description: Optional[str] = "N/A"

class Education(BaseModel):
    """Defines the structure for a single education entry."""
    degree: Optional[str] = "N/A"
    institute: Optional[str] = "N/A"
    start_date: Optional[str] = "N/A"
    end_date: Optional[str] = "N/A"

class Candidate(BaseModel):
    """
    The main model representing a candidate's resume.
    This directly maps to the 'resumes' table schema.
    """
    id: Optional[int] = None
    created_at: Optional[datetime] = None
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    linkedin: Optional[str] = None
    summary: Optional[str] = None
    skills: Optional[List[str]] = []
    employment_history: Optional[List[Employment]] = []
    education: Optional[List[Education]] = []
    certifications: Optional[List[str]] = []
    drive_file_id: Optional[str] = None

    # This is the updated syntax for Pydantic V2
    model_config = ConfigDict(from_attributes=True)

class Job(BaseModel):
    """
    The main model representing a job requisition.
    This directly maps to the 'Jobs' table schema.
    """
    id: Optional[int] = None
    created_at: Optional[datetime] = None
    title: str
    department: Optional[str] = None
    location: Optional[str] = None
    status: Optional[str] = 'Open'
    job_description: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

class JobApplication(BaseModel):
    """
    Represents the link between a candidate and a job.
    Maps to the 'Job_Applications' table.
    """
    id: Optional[int] = None
    candidate_id: int
    job_id: int
    status: Optional[str] = 'Sourced'
    applied_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class CommentCreate(BaseModel):
    comment_text: str

class Comment(BaseModel):
    id: int
    candidate_id: int
    comment_text: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class InterviewCreate(BaseModel):
    job_application_id: int
    interview_type: str
    scheduled_at: datetime

class Interview(BaseModel):
    id: int
    job_application_id: int
    interview_type: str
    status: str
    scheduled_at: datetime
    feedback: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class TagCreate(BaseModel):
    name: str

class Tag(BaseModel):
    id: int
    name: str

    model_config = ConfigDict(from_attributes=True)

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: str

class Token(BaseModel):
    access_token: str
    token_type: str