# backend/security.py

from passlib.context import CryptContext
from datetime import datetime, timedelta, timezone # Import datetime
from jose import JWTError, jwt                   # Import jose
from config import settings                      # Import our new settings
from fastapi.security import OAuth2PasswordBearer



# --- Password Hashing (from before) ---
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login")

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


# --- NEW: JWT Creation ---

def create_access_token(data: dict, expires_delta: timedelta | None = None):
    """
    Creates a new JWT access token.
    """
    to_encode = data.copy()
    
    # Set the token expiration time
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        # Default to 15 minutes if not specified
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
        
    to_encode.update({"exp": expire})
    
    # "data" will be stored in the "sub" (subject) claim
    to_encode.update({"sub": str(data.get("sub"))}) 
    
    # Create the token using our secret key and algorithm from .env
    encoded_jwt = jwt.encode(
        to_encode, 
        settings.secret_key, 
        algorithm=settings.algorithm
    )
    return encoded_jwt