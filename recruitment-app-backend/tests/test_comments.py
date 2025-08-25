# tests/test_comments.py
import pytest
from datetime import datetime
from fastapi.testclient import TestClient
from main import app
from routers.candidates import get_db_connection

# --- FAKE DATABASE OBJECTS ---
class FakeCursor:
    def __init__(self, data_to_return):
        self._data = data_to_return
    def execute(self, *args, **kwargs): pass
    def fetchone(self): return self._data
    def fetchall(self): return self._data
    def __enter__(self): return self
    def __exit__(self, type, value, traceback): pass

class FakeConnection:
    def __init__(self, data_to_return=None):
        self._data_to_return = data_to_return
    def cursor(self, cursor_factory=None):
        return FakeCursor(self._data_to_return)
    def commit(self): pass
    def rollback(self): pass

# --- FAKE DATA ---
MOCK_TIMESTAMP = datetime.utcnow().isoformat()
MOCK_COMMENTS_LIST = [
    {"id": 1, "candidate_id": 1, "comment_text": "Strong technical skills.", "created_at": MOCK_TIMESTAMP},
    {"id": 2, "candidate_id": 1, "comment_text": "Good team player.", "created_at": MOCK_TIMESTAMP}
]

# --- FIXTURE: TestClient ---
@pytest.fixture
def client():
    return TestClient(app)

# --- TESTS ---
def test_get_comments_for_candidate(client):
    """GET all comments for a candidate"""
    app.dependency_overrides[get_db_connection] = lambda: FakeConnection(MOCK_COMMENTS_LIST)

    response = client.get("/api/candidates/1/comments")

    assert response.status_code == 200
    assert response.json() == MOCK_COMMENTS_LIST

    app.dependency_overrides = {}

def test_create_comment_for_candidate(client):
    """POST a new comment for a candidate"""
    new_comment_data = {"comment_text": "Excellent communication."}
    expected_response = {
        "id": 3, "candidate_id": 1, "comment_text": "Excellent communication.", "created_at": MOCK_TIMESTAMP
    }

    app.dependency_overrides[get_db_connection] = lambda: FakeConnection(expected_response)

    response = client.post("/api/candidates/1/comments", json=new_comment_data)

    assert response.status_code == 201
    assert response.json() == expected_response

    app.dependency_overrides = {}
