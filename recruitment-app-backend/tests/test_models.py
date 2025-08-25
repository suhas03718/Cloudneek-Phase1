import pytest
from datetime import datetime
from pydantic import ValidationError

from models import (
    Employment, Education, Candidate, Job, JobApplication,
    Comment, Interview, Tag, UserCreate, Token
)

def test_employment_defaults():
    emp = Employment()
    assert emp.job_title == "N/A"
    assert emp.employer == "N/A"

def test_education_defaults():
    edu = Education()
    assert edu.degree == "N/A"
    assert edu.institute == "N/A"

def test_candidate_creation_valid():
    candidate = Candidate(
        name="Alice",
        email="alice@example.com",
        phone="1234567890",
        skills=["Python", "SQL"]
    )
    assert candidate.name == "Alice"
    assert candidate.email == "alice@example.com"
    assert "Python" in candidate.skills

def test_candidate_invalid_email():
    with pytest.raises(ValidationError):
        Candidate(name="Bob", email="not-an-email")

def test_job_defaults():
    job = Job(title="Data Analyst")
    assert job.status == "Open"
    assert job.title == "Data Analyst"

def test_job_application_defaults():
    app = JobApplication(candidate_id=1, job_id=2)
    assert app.status == "Sourced"

def test_comment_creation():
    comment = Comment(
        id=1, candidate_id=10,
        comment_text="Great candidate",
        created_at=datetime.utcnow()
    )
    assert comment.comment_text == "Great candidate"

def test_interview_creation():
    interview = Interview(
        id=1,
        job_application_id=100,
        interview_type="Technical",
        status="Scheduled",
        scheduled_at=datetime.utcnow(),
        created_at=datetime.utcnow()
    )
    assert interview.interview_type == "Technical"

def test_tag_creation():
    tag = Tag(id=1, name="Python")
    assert tag.name == "Python"

def test_user_create_valid():
    user = UserCreate(
        email="user@example.com",
        password="secret123",
        full_name="Test User",
        role="admin"
    )
    assert user.email == "user@example.com"
    assert user.role == "admin"

def test_user_create_invalid_email():
    with pytest.raises(ValidationError):
        UserCreate(email="bad-email", password="123", full_name="X", role="user")

def test_token_model():
    token = Token(access_token="abc123", token_type="bearer")
    assert token.access_token == "abc123"
    assert token.token_type == "bearer"
