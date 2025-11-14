# backend/config.py

from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # These variable names MUST match the names in your .env file (case-insensitive)
    secret_key: str
    access_token_expire_minutes: int
    algorithm: str

    class Config:
        # Tell pydantic-settings to load variables from a .env file
        env_file = ".env"

# Create a single instance of the settings to be imported by other files
settings = Settings()

# Note: We need pydantic-settings for this
# 1. Stop your server
# 2. Run: pip install pydantic-settings
# 3. Add: pydantic-settings==2.3.4 to your requirements.txt