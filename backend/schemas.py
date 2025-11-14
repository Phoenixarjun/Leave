# backend/schemas.py

from pydantic import BaseModel, EmailStr
from datetime import date 
# --- User Schemas ---

class UserBase(BaseModel):
    """
    Base model with fields shared by creating and reading users.
    """
    username: str
    email: EmailStr  # Pydantic will auto-validate that this is a valid email


class UserCreate(UserBase):
    """
    Model for *creating* a new user (e.g., at registration).
    It inherits 'username' and 'email' from UserBase.
    """
    password: str  # We expect a plain-text password from the user


class User(UserBase):
    """
    Model for *reading* user data (e.g., sending it back from the API).
    It inherits 'username' and 'email'.
    """
    id: int

    # This tells Pydantic to read data even if it's not a dict,
    # but an ORM model (or in our case, a database row object).
    class Config:
        from_attributes = True 
        # In Pydantic V2 (which you likely have), orm_mode is deprecated.
        # If you get a warning, replace `orm_mode = True` with:
        # from_attributes = True



class Token(BaseModel):
    """
    Model for the JWT response.
    """
    access_token: str
    token_type: str



class TokenData(BaseModel):
    """
    Model for the data we stored inside the JWT.
    """
    sub: str | None = None # 'sub' is the standard name for the token "subject"





# --- NEW: Leave Schemas ---

class LeaveBase(BaseModel):
    """
    Base model for leave requests.
    """
    start_date: date
    end_date: date
    leave_type: str # "Sick", "Annual", etc.
    reason: str

class LeaveCreate(LeaveBase):
    """
    Model for *creating* a leave request (what the user sends).
    It inherits all fields from LeaveBase.
    """
    pass # Nothing else needed

class Leave(LeaveBase):
    """
    Model for *reading* a leave request (what we send back).
    """
    id: int
    status: str
    user_id: int
    
    class Config:
        from_attributes = True # for Pydantic V2





class UserStats(BaseModel):
    """
    Model for user's dashboard stats.
    """
    total_pending: int
    total_days_approved: int
    yearly_limit: int
    remaining_days: int