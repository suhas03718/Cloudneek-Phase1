---
## How to Run the Automated Backend Tests

These tests verify the backend API logic without needing a database or other external services.

1.  **Navigate to the Backend Directory**:
    ```bash
    cd recruitment-app-backend
    ```

2.  **Create and Activate a Virtual Environment**:
    ```bash
    python -m venv cnmobile-env
    # On Windows: .\cnmobile-env\Scripts\activate
    # On macOS/Linux: source cnmobile-env/bin/activate
    ```

3.  **Install All Dependencies**:
    This command installs both the main app libraries and the testing libraries.
    ```bash
    pip install -r requirements-dev.txt
    ```

4.  **Run the Test Suite**:
    ```bash
    pytest
    ```

**Expected Result:** You will see a summary showing that all 4 tests passed successfully.