import pytest
from fastapi.testclient import TestClient
from main import app
from routers import auth as auth_router

client = TestClient(app)


# ------------------ Fixtures ------------------
@pytest.fixture(autouse=True)
def clear_overrides():
    app.dependency_overrides = {}
    yield
    app.dependency_overrides = {}


# ------------------ Helpers ------------------
class FakeCursor:
    def __init__(self, user=None, raise_integrity=False, raise_error=False):
        self.user = user
        self.raise_integrity = raise_integrity
        self.raise_error = raise_error
        self.rowcount = 1

    def __enter__(self): return self
    def __exit__(self, *a): pass

    def execute(self, q, p=None):
        if self.raise_integrity:
            raise auth_router.psycopg2.IntegrityError()
        if self.raise_error:
            raise Exception("DB error")

    def fetchone(self):
        return self.user


class FakeDB:
    def __init__(self, cursor):
        self._cursor = cursor
    def cursor(self, *a, **kw): return self._cursor
    def commit(self): pass
    def rollback(self): pass


# ------------------ Tests: Register ------------------

def test_register_user_success(monkeypatch):
    def override_db(): yield FakeDB(FakeCursor())
    app.dependency_overrides[auth_router.get_db_connection] = override_db

    # patch hash
    monkeypatch.setattr(auth_router, "get_password_hash", lambda pw: "hashed")

    response = client.post("/api/users/register", json={
        "email": "test@example.com",
        "password": "123",
        "full_name": "Test User",
        "role": "admin"
    })
    assert response.status_code == 201
    assert response.json()["message"] == "User registered successfully"


def test_register_user_duplicate(monkeypatch):
    def override_db(): yield FakeDB(FakeCursor(raise_integrity=True))
    app.dependency_overrides[auth_router.get_db_connection] = override_db
    monkeypatch.setattr(auth_router, "get_password_hash", lambda pw: "hashed")

    response = client.post("/api/users/register", json={
        "email": "duplicate@example.com",
        "password": "123",
        "full_name": "Dup User",
        "role": "user"
    })
    assert response.status_code == 409
    assert "already registered" in response.json()["detail"]


def test_register_user_db_error(monkeypatch):
    def override_db(): yield FakeDB(FakeCursor(raise_error=True))
    app.dependency_overrides[auth_router.get_db_connection] = override_db
    monkeypatch.setattr(auth_router, "get_password_hash", lambda pw: "hashed")

    response = client.post("/api/users/register", json={
        "email": "err@example.com",
        "password": "123",
        "full_name": "Err User",
        "role": "user"
    })
    assert response.status_code == 500
    assert "database error" in response.json()["detail"].lower()


# ------------------ Tests: Login ------------------

def test_login_success(monkeypatch):
    user = {"id": 1, "email": "test@example.com", "hashed_password": "hashed", "role": "user"}

    def override_db(): yield FakeDB(FakeCursor(user=user))
    app.dependency_overrides[auth_router.get_db_connection] = override_db

    monkeypatch.setattr(auth_router, "verify_password", lambda pw, hpw: True)
    monkeypatch.setattr(auth_router, "create_access_token", lambda data: "fake_token")

    response = client.post("/api/token", data={"username": "test@example.com", "password": "123"})
    assert response.status_code == 200
    assert response.json()["access_token"] == "fake_token"


def test_login_invalid_password(monkeypatch):
    user = {"id": 1, "email": "test@example.com", "hashed_password": "hashed", "role": "user"}

    def override_db(): yield FakeDB(FakeCursor(user=user))
    app.dependency_overrides[auth_router.get_db_connection] = override_db

    monkeypatch.setattr(auth_router, "verify_password", lambda pw, hpw: False)

    response = client.post("/api/token", data={"username": "test@example.com", "password": "wrong"})
    assert response.status_code == 401
    assert "Incorrect email or password" in response.json()["detail"]


def test_login_user_not_found(monkeypatch):
    def override_db(): yield FakeDB(FakeCursor(user=None))
    app.dependency_overrides[auth_router.get_db_connection] = override_db

    monkeypatch.setattr(auth_router, "verify_password", lambda pw, hpw: False)

    response = client.post("/api/token", data={"username": "missing@example.com", "password": "123"})
    assert response.status_code == 401


def test_login_db_error(monkeypatch):
    def override_db(): yield FakeDB(FakeCursor(raise_error=True))
    app.dependency_overrides[auth_router.get_db_connection] = override_db

    response = client.post("/api/token", data={"username": "err@example.com", "password": "123"})
    assert response.status_code == 500
    assert "unexpected error" in response.json()["detail"].lower()
