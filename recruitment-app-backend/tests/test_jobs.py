import pytest
from fastapi.testclient import TestClient
from main import app
from routers import jobs as jobs_router

client = TestClient(app)


# ------------------ Fixtures ------------------
@pytest.fixture(autouse=True)
def clear_overrides():
    app.dependency_overrides = {}
    yield
    app.dependency_overrides = {}


# ------------------ Tests ------------------

def test_list_jobs():
    def override_db():
        class FakeDB:
            def cursor(self, cursor_factory=None):
                class C:
                    def __enter__(self): return self
                    def __exit__(self, *a): pass
                    def execute(self, q, p=None): pass
                    def fetchall(self):
                        return [{"id": 1, "title": "Dev", "status": "Open"}]
                return C()
        yield FakeDB()

    app.dependency_overrides[jobs_router.get_db_connection] = override_db
    response = client.get("/api/jobs/")
    assert response.status_code == 200
    assert response.json()[0]["title"] == "Dev"


def test_create_job():
    def override_db():
        class FakeDB:
            def cursor(self, cursor_factory=None):
                class C:
                    def __enter__(self): return self
                    def __exit__(self, *a): pass
                    def execute(self, q, p=None): pass
                    def fetchone(self):
                        return {"id": 1, "title": "New Job", "status": "Open"}
                return C()
            def commit(self): pass
            def rollback(self): pass
        yield FakeDB()

    app.dependency_overrides[jobs_router.get_db_connection] = override_db
    response = client.post("/api/jobs/", json={
        "title": "New Job",
        "department": "IT",
        "location": "Remote",
        "status": "Open",
        "job_description": "Testing"
    })
    assert response.status_code == 201
    assert response.json()["title"] == "New Job"


def test_get_job_found():
    def override_db():
        class FakeDB:
            def cursor(self, cursor_factory=None):
                class C:
                    def __enter__(self): return self
                    def __exit__(self, *a): pass
                    def execute(self, q, p=None): pass
                    def fetchone(self): return {"id": 1, "title": "Dev", "status": "Open"}
                return C()
        yield FakeDB()

    app.dependency_overrides[jobs_router.get_db_connection] = override_db
    response = client.get("/api/jobs/1")
    assert response.status_code == 200
    assert response.json()["title"] == "Dev"


def test_get_job_not_found():
    def override_db():
        class FakeDB:
            def cursor(self, cursor_factory=None):
                class C:
                    def __enter__(self): return self
                    def __exit__(self, *a): pass
                    def execute(self, q, p=None): pass
                    def fetchone(self): return None
                return C()
        yield FakeDB()

    app.dependency_overrides[jobs_router.get_db_connection] = override_db
    response = client.get("/api/jobs/999")
    assert response.status_code == 404


def test_apply_candidate_duplicate():
    def override_db():
        class FakeDB:
            def cursor(self, cursor_factory=None):
                class C:
                    def __enter__(self): return self
                    def __exit__(self, *a): pass
                    def execute(self, q, p=None):
                        raise jobs_router.psycopg2.IntegrityError()
                    def fetchone(self): return None
                return C()
            def commit(self): pass
            def rollback(self): pass
        yield FakeDB()

    app.dependency_overrides[jobs_router.get_db_connection] = override_db
    response = client.post("/api/jobs/1/candidates/2")
    assert response.status_code == 409
    assert "already been assigned" in response.json()["detail"]


def test_list_job_applications():
    def override_db():
        class FakeDB:
            def cursor(self, cursor_factory=None):
                class C:
                    def __enter__(self): return self
                    def __exit__(self, *a): pass
                    def execute(self, q, p=None): pass
                    def fetchall(self): return [{"id": 1, "job_id": 1, "candidate_id": 2}]
                return C()
        yield FakeDB()

    app.dependency_overrides[jobs_router.get_db_connection] = override_db
    response = client.get("/api/job_applications/")
    assert response.status_code == 200
    assert response.json()[0]["candidate_id"] == 2


def test_list_job_applications_detailed():
    def override_db():
        class FakeDB:
            def cursor(self, cursor_factory=None):
                class C:
                    def __enter__(self): return self
                    def __exit__(self, *a): pass
                    def execute(self, q, p=None): pass
                    def fetchall(self):
                        return [{
                            "id": 1, "candidate_id": 2, "job_id": 1,
                            "candidate_name": "Alice", "job_title": "Dev"
                        }]
                return C()
        yield FakeDB()

    app.dependency_overrides[jobs_router.get_db_connection] = override_db
    response = client.get("/api/job_applications/detailed")
    assert response.status_code == 200
    assert response.json()[0]["candidate_name"] == "Alice"
