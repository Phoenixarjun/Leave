# backend/main.py

from fastapi import FastAPI, HTTPException, status, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from datetime import timedelta, date
from jose import JWTError, jwt
from typing import List # Import List for future use
from sqlalchemy import func, select

# --- Local Imports ---
# Database
from database import database, metadata, engine, users, leaves

# Security
from security import (
    get_password_hash, 
    verify_password, 
    create_access_token, 
    oauth2_scheme
)
# Schemas
from schemas import (
    UserCreate, User, Token, TokenData, LeaveCreate, Leave, UserStats
)

# Configuration
from config import settings

# --- Database Table Creation ---
# This creates 'users' and 'leaves' tables if they don't exist
metadata.create_all(bind=engine)


# --- FastAPI App Instance ---
app = FastAPI()


# --- CORS Configuration ---
# Allows our React frontend (running on :5173) to talk to our backend (:8000)
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Database Connection Lifespan Events ---
@app.on_event("startup")
async def startup():
    print("Connecting to database...")
    await database.connect()
    print("Database connection established.")

@app.on_event("shutdown")
async def shutdown():
    print("Disconnecting from database...")
    await database.disconnect()
    print("Database connection closed.")


# --- Test Endpoint ---
@app.get("/")
async def read_root():
    return {"message": "Hello! The Leave App API is running."}


# --- Authentication Endpoints ---

@app.post("/register", response_model=User, status_code=status.HTTP_201_CREATED)
async def register_user(user: UserCreate):
    """
    Registers a new user.
    """
    hashed_password = get_password_hash(user.password)

    # Check for existing email
    query = users.select().where(users.c.email == user.email)
    existing_user = await database.fetch_one(query)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered."
        )
        
    # Check for existing username
    query = users.select().where(users.c.username == user.username)
    existing_user = await database.fetch_one(query)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_4B00_BAD_REQUEST,
            detail="Username already taken."
        )

    # Create the new user
    insert_query = users.insert().values(
        email=user.email,
        username=user.username,
        hashed_password=hashed_password
    )
    last_record_id = await database.execute(insert_query)

    return {
        "id": last_record_id,
        "email": user.email,
        "username": user.username
    }


@app.post("/login", response_model=Token)
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends()
):
    """
    Logs a user in by verifying credentials and returning a JWT token.
    """
    # Find user by email (which we use as the 'username' in the form)
    query = users.select().where(users.c.email == form_data.username)
    user = await database.fetch_one(query)

    # Check if user exists and password is correct
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Create the JWT token
    access_token_expires = timedelta(
        minutes=settings.access_token_expire_minutes
    )
    token_data = {"sub": user.email}
    access_token = create_access_token(
        data=token_data, expires_delta=access_token_expires
    )

    return {"access_token": access_token, "token_type": "bearer"}


# --- Security Dependency ---

async def get_current_user(token: str = Depends(oauth2_scheme)):
    """
    Dependency to get the current user from a JWT token.
    Decodes token, validates it, and fetches the user from the DB.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        # Decode the token
        payload = jwt.decode(
            token, 
            settings.secret_key, 
            algorithms=[settings.algorithm]
        )
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = TokenData(sub=email)
    except JWTError:
        raise credentials_exception

    # Fetch the user from the database
    query = users.select().where(users.c.email == token_data.sub)
    user = await database.fetch_one(query)

    if user is None:
        raise credentials_exception
        
    # Returns the user object (as a 'Row' object, which acts like a dict)
    return user


# --- Protected User Endpoint ---

@app.get("/users/me", response_model=User)
async def read_users_me(current_user = Depends(get_current_user)):
    """
    Protected endpoint to fetch the current logged-in user's details.
    """
    # The 'current_user' is provided by the 'get_current_user' dependency
    return current_user


# --- Protected Leave Endpoints ---

@app.post("/leaves", response_model=Leave, status_code=status.HTTP_201_CREATED)
async def create_leave_request(
    leave: LeaveCreate, # The leave data from the request body
    current_user = Depends(get_current_user) # Our security dependency
):
    """
    Creates a new leave request for the currently logged-in user.
    """
    
    # Get the user's ID from our 'current_user' dependency
    user_id = current_user.id 

    # Build the query to insert the leave request
    query = leaves.insert().values(
        start_date=leave.start_date,
        end_date=leave.end_date,
        leave_type=leave.leave_type,
        reason=leave.reason,
        status="Pending",  # Default status
        user_id=user_id     # Link it to the logged-in user!
    )
    
    # Execute the query
    last_record_id = await database.execute(query)

    # Return the newly created leave request
    return {
        "id": last_record_id,
        "start_date": leave.start_date,
        "end_date": leave.end_date,
        "leave_type": leave.leave_type,
        "reason": leave.reason,
        "status": "Pending",
        "user_id": user_id
    }


# --- NEW: Get All Leave Requests for Current User ---

@app.get("/leaves", response_model=List[Leave])
async def get_user_leave_requests(
    current_user = Depends(get_current_user)
):
    """
    Fetches all leave requests for the currently logged-in user.
    """
    
    # 1. Get the current user's ID
    user_id = current_user.id
    
    # 2. Build the query to find all leaves
    #    where the 'user_id' column matches our user's ID.
    #    We also order by 'start_date' descending (newest first).
    query = leaves.select().where(
        leaves.c.user_id == user_id
    ).order_by(leaves.c.start_date.desc())
    
    # 3. Execute the query
    #    'fetch_all' returns a list of all matching rows.
    user_leaves = await database.fetch_all(query)
    
    # 4. Return the list
    return user_leaves



# ... (after the create_leave_request function) ...

@app.post("/leaves/process", status_code=status.HTTP_200_OK)
async def process_pending_leaves(
    current_user = Depends(get_current_user)
):
    """
    Processes all "Pending" leave requests for the current user
    and updates their status based on the 15-day annual limit.
    """
    
    user_id = current_user.id
    YEARLY_LIMIT = 15
    current_year = str(date.today().year)
    
    # --- 1. Calculate days already APPROVED this year ---
    day_diff = func.julianday(leaves.c.end_date) - func.julianday(leaves.c.start_date) + 1
    
    query_days = (
        select(func.sum(day_diff))
        .where(leaves.c.user_id == user_id)
        .where(leaves.c.status == "Approved")
        .where(func.strftime('%Y', leaves.c.start_date) == current_year)
    )
    
    # This is our "running total" of approved days
    days_taken = await database.fetch_val(query_days)
    if days_taken is None:
        days_taken = 0

    # --- 2. Get all PENDING leaves for this user ---
    # We must process them in order (oldest first)
    query_pending = (
        select(leaves)
        .where(leaves.c.user_id == user_id)
        .where(leaves.c.status == "Pending")
        .order_by(leaves.c.start_date.asc())
    )
    
    pending_leaves = await database.fetch_all(query_pending)
    
    leaves_processed = 0

    # --- 3. Loop through each pending leave and apply logic ---
    for leave in pending_leaves:
        # Calculate requested days for *this* leave
        # We need to use .days here as 'leave.end_date' is a Python date object
        requested_days = (leave.end_date - leave.start_date).days + 1
        
        new_status = ""
        
        # Apply logic
        if (days_taken + requested_days) <= YEARLY_LIMIT:
            new_status = "Approved"
            # CRITICAL: Add these days to our running total!
            days_taken += requested_days
        else:
            new_status = "Rejected"
            
        # Update this specific leave in the database
        update_query = (
            leaves.update()
            .where(leaves.c.id == leave.id)
            .values(status=new_status)
        )
        await database.execute(update_query)
        leaves_processed += 1

    return {
        "message": f"Processing complete. {leaves_processed} leaves updated."
    }


# ... (after POST /leaves/process endpoint) ...

# --- NEW: Get User Stats Endpoint (Protected) ---

@app.get("/users/me/stats", response_model=UserStats)
async def get_user_stats(
    current_user = Depends(get_current_user)
):
    """
    Calculates and returns key stats for the current user's leaves.
    """
    
    user_id = current_user.id
    YEARLY_LIMIT = 15
    current_year = str(date.today().year)
    
    # --- 1. Query for Pending Count ---
    query_pending = (
        select(func.count(leaves.c.id))
        .where(leaves.c.user_id == user_id)
        .where(leaves.c.status == "Pending")
    )
    total_pending = await database.fetch_val(query_pending)

    # --- 2. Query for Total Days Approved This Year ---
    day_diff = func.julianday(leaves.c.end_date) - func.julianday(leaves.c.start_date) + 1
    
    query_days = (
        select(func.sum(day_diff))
        .where(leaves.c.user_id == user_id)
        .where(leaves.c.status == "Approved")
        .where(func.strftime('%Y', leaves.c.start_date) == current_year)
    )
    
    total_days_approved = await database.fetch_val(query_days)
    if total_days_approved is None:
        total_days_approved = 0

    # --- 3. Calculate Remaining Days ---
    remaining_days = YEARLY_LIMIT - total_days_approved

    # --- 4. Return the results ---
    return {
        "total_pending": total_pending,
        "total_days_approved": total_days_approved,
        "yearly_limit": YEARLY_LIMIT,
        "remaining_days": remaining_days
    }




@app.delete("/leaves/{leave_id}", status_code=status.HTTP_204_NO_CONTENT)
async def cancel_leave_request(
    leave_id: int,
    current_user = Depends(get_current_user)
):
    """
    Cancels (deletes) a PENDING leave request for the current user.
    """
    
    user_id = current_user.id
    
    # 1. Find the leave request
    query = leaves.select().where(leaves.c.id == leave_id)
    leave = await database.fetch_one(query)

    # --- 2. Security Checks ---
    if not leave:
        # If the leave doesn't exist
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Leave request not found."
        )
        
    if leave.user_id != user_id:
        # If the leave belongs to ANOTHER user
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to cancel this request."
        )
        
    if leave.status != "Pending":
        # If the leave is already Approved or Rejected
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PENDING requests can be cancelled."
        )

    # --- 3. Delete the request ---
    delete_query = leaves.delete().where(leaves.c.id == leave_id)
    await database.execute(delete_query)
    
    # A 204 response means "Success, but no content to return"
    return