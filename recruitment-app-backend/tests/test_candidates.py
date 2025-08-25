# tests/test_candidates.py
import sys, os
import pytest
from fastapi.testclient import TestClient
from unittest.mock import MagicMock

# Add project root
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import app
from routers import candidates as candidates_router

# ------------------------
# Fixtures
# ------------------------

@pytest.fixture
def client():
    """FastAPI TestClient with DB dependency overridden."""
    # Fake database connection (with cursor() context manager)
    class FakeCursor:
        def __init__(self, rows=None):
            self.rows = rows or []
        def __enter__(self): return self
        def __exit__(self, exc_type, exc_val, exc_tb): pass
        def execute(self, query, params=None): pass
        def fetchall(self): return self.rows
        def fetchone(self): return self.rows[0] if self.rows else None

    class FakeDB:
        def __init__(self, rows=None):
            self.rows = rows or []
        def cursor(self, cursor_factory=None):
            return FakeCursor(self.rows)

    def override_get_db_connection():
        # Example candidate row (must match Candidate model schema)
        rows = [{
            "id": 1,
            "created_at": "2024-01-01T00:00:00",
            "name": "Alice",
            "email": "alice@example.com",
            "phone": "1234567890",
            "linkedin": None,
            "summary": "Great candidate",
            "skills": ["Python", "SQL"],
            "employment_history": [],
            "education": [],
            "certifications": [],
            "drive_file_id": None,
        }]
        yield FakeDB(rows)

    app.dependency_overrides[candidates_router.get_db_connection] = override_get_db_connection
    yield TestClient(app)
    app.dependency_overrides.clear()

# ------------------------
# Tests
# ------------------------

def test_list_candidates(client):
    response = client.get("/api/candidates/?page=1&size=10")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert data[0]["name"] == "Alice"

def test_get_candidate(client):
    response = client.get("/api/candidates/1")
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "alice@example.com"

def test_get_candidate_not_found(client):
    # Override with no rows
    def override_empty_db():
        class FakeDB:
            def cursor(self, cursor_factory=None):
                class FakeCursor:
                    def __enter__(self): return self
                    def __exit__(self, a, b, c): pass
                    def execute(self, q, p=None): pass
                    def fetchone(self): return None
                return FakeCursor()
        yield FakeDB()

    app.dependency_overrides[candidates_router.get_db_connection] = override_empty_db
    response = client.get("/api/candidates/999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Candidate not found"

def test_search_candidates(client):
    response = client.get("/api/candidates/search/?q=Python")
    assert response.status_code == 200
    data = response.json()
    assert len(data) > 0
    assert "Python" in data[0]["skills"]

def test_search_candidates_no_query(client):
    response = client.get("/api/candidates/search/")
    assert response.status_code == 200
    assert response.json() == []
