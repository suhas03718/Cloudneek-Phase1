import sys, os
import pytest
from fastapi.testclient import TestClient

# Add project root (recruitment-app-backend) to sys.path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import app

@pytest.fixture
def client():
    """Fixture to provide a reusable FastAPI test client."""
    return TestClient(app)
