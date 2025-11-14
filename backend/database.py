# backend/database.py

import databases
import sqlalchemy

# 1. ASYNC URL
DATABASE_URL = "sqlite+aiosqlite:///./leave_app.db"

# 2. SYNC URL
SYNC_DATABASE_URL = "sqlite:///./leave_app.db"

# 3. The 'database' instance
database = databases.Database(DATABASE_URL)

# 4. The SQLAlchemy 'metadata'
metadata = sqlalchemy.MetaData()

# 5. The 'users' table definition (unchanged)
users = sqlalchemy.Table(
    "users",
    metadata,
    sqlalchemy.Column("id", sqlalchemy.Integer, primary_key=True),
    sqlalchemy.Column("email", sqlalchemy.String, unique=True, index=True, nullable=False),
    sqlalchemy.Column("username", sqlalchemy.String, unique=True, index=True, nullable=False),
    sqlalchemy.Column("hashed_password", sqlalchemy.String, nullable=False),
)

# --- 'leaves' Table Definition (with new field) ---
leaves = sqlalchemy.Table(
    "leaves",
    metadata,
    sqlalchemy.Column("id", sqlalchemy.Integer, primary_key=True),
    sqlalchemy.Column("start_date", sqlalchemy.Date, nullable=False),
    sqlalchemy.Column("end_date", sqlalchemy.Date, nullable=False),
    
    # --- NEW FIELD ---
    # This will store the category, e.g., "Sick", "Annual", "Unpaid"
    sqlalchemy.Column("leave_type", sqlalchemy.String, nullable=False),
    
    sqlalchemy.Column("reason", sqlalchemy.String, nullable=False),
    sqlalchemy.Column("status", sqlalchemy.String, default="Pending"), # e.g., Pending, Approved, Rejected
    
    # --- This is the Foreign Key (unchanged) ---
    sqlalchemy.Column("user_id", sqlalchemy.Integer, sqlalchemy.ForeignKey("users.id"), nullable=False),
)


# 6. The 'engine' (unchanged)
engine = sqlalchemy.create_engine(
    SYNC_DATABASE_URL, connect_args={"check_same_thread": False}
)