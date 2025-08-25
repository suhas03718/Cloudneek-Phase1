import pytest
from fastapi.testclient import TestClient
from unittest.mock import MagicMock
from routers import interviews
from main import app

client = TestClient(app)


@pytest.fixture
def mock_db(mocker):
    mock_conn = MagicMock()
    mock_cursor = mocker.MagicMock()
    mock_conn.cursor.return_value.__enter__.return_value = mock_cursor
    return mock_conn, mock_cursor


def test_schedule_interview(mocker, mock_db):
    mock_conn, mock_cursor = mock_db
    mock_cursor.fetchone.return_value = {
        "id": 1,
        "job_application_id": 1,
        "interview_type": "HR",
        "scheduled_at": "2025-08-28T10:00:00",
        "status": "scheduled",
        "created_at": "2025-08-20T09:00:00"
    }

    app.dependency_overrides[interviews.get_db_connection] = lambda: mock_conn

    response = client.post(
        "/api/interviews/",
        json={
            "job_application_id": 1,
            "interview_type": "HR",
            "scheduled_at": "2025-08-28T10:00:00"
        }
    )

    assert response.status_code == 201
    data = response.json()
    assert data["status"] == "scheduled"
    assert data["created_at"] == "2025-08-20T09:00:00"


def test_get_all_interviews(mocker, mock_db):
    mock_conn, mock_cursor = mock_db
    mock_cursor.fetchall.return_value = [
        {
            "id": 1,
            "job_application_id": 1,
            "interview_type": "HR",
            "scheduled_at": "2025-08-28T10:00:00",
            "status": "scheduled",
            "created_at": "2025-08-20T09:00:00"
        }
    ]

    app.dependency_overrides[interviews.get_db_connection] = lambda: mock_conn

    response = client.get("/api/interviews/")

    assert response.status_code == 200
    data = response.json()
    assert data[0]["status"] == "scheduled"


def test_get_interviews_for_application(mocker, mock_db):
    mock_conn, mock_cursor = mock_db
    mock_cursor.fetchall.return_value = [
        {
            "id": 1,
            "job_application_id": 2,
            "interview_type": "Technical",
            "scheduled_at": "2025-08-29T11:00:00",
            "status": "scheduled",
            "created_at": "2025-08-21T09:30:00"
        }
    ]

    app.dependency_overrides[interviews.get_db_connection] = lambda: mock_conn

    response = client.get("/api/applications/2/interviews")  # ✅ corrected path

    assert response.status_code == 200
    data = response.json()
    assert data[0]["job_application_id"] == 2
    assert data[0]["interview_type"] == "Technical"
