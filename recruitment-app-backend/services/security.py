# in services/security.py
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from .auth_helpers import SECRET_KEY, ALGORITHM
# Setup the context for password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

# ... (keep the existing pwd_context, verify_password, and get_password_hash functions)

# This object tells FastAPI where to look for the token.
# The `tokenUrl` should point to your login endpoint.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/token")

def get_current_user(token: str = Depends(oauth2_scheme)):
    """
    Decodes the JWT token from the request header to verify the user's identity.
    This function acts as a dependency for protected endpoints.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        # Try to decode the token using your secret key
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            # If the email (subject) is not in the token, it's invalid
            raise credentials_exception
    except JWTError:
        # If the token is expired or malformed, it will raise an error
        raise credentials_exception
    
    # If successful, return the token's payload (which contains email and role)
    return payload