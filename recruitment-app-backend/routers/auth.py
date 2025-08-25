# in routers/auth.py
from fastapi import HTTPException
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from models import UserCreate, Token
from services.security import get_password_hash, verify_password
from services.auth_helpers import create_access_token
from .candidates import get_db_connection
import psycopg2
from psycopg2.extras import RealDictCursor

# Initialize the router for authentication endpoints
router = APIRouter()

# --- Endpoint for User Registration ---
@router.post("/api/users/register", status_code=status.HTTP_201_CREATED, summary="Register a new user")
def register_user(user: UserCreate, db=Depends(get_db_connection)):
    """
    Handles the creation of a new user with robust error handling.
    """
    hashed_password = get_password_hash(user.password)
    
    try:
        with db.cursor() as cursor:
            # Execute the SQL command to insert the new user
            cursor.execute(
                "INSERT INTO Users (email, hashed_password, full_name, role) VALUES (%s, %s, %s, %s)",
                (user.email, hashed_password, user.full_name, user.role)
            )
            db.commit() # Save the changes to the database

    except psycopg2.IntegrityError:
        # This error is correctly raised if the email already exists
        db.rollback()
        raise HTTPException(status_code=409, detail="Email already registered") # Use 409 Conflict for duplicates

    except Exception as e:
        # Catch any other potential database errors and roll back
        db.rollback()
        print(f"--- UNEXPECTED DATABASE ERROR ---")
        print(f"Error: {e}")
        print(f"-------------------------------")
        raise HTTPException(status_code=500, detail="A database error occurred during registration.")
        
    return {"message": "User registered successfully"}


# --- Endpoint for User Login ---
@router.post("/api/token", response_model=Token, summary="User login to get an access token")
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db=Depends(get_db_connection)):
    try:
        with db.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute("SELECT * FROM Users WHERE email = %s", (form_data.username,))
            user = cursor.fetchone()

        if not user or not verify_password(form_data.password, user['hashed_password']):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )

        token_data = {"sub": user['email'], "role": user['role'], "user_id": user['id']}
        access_token = create_access_token(data=token_data)
        return {"access_token": access_token, "token_type": "bearer"}

    except HTTPException:
        # ✅ re-raise auth failures correctly
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"An unexpected error occurred during login: {e}")