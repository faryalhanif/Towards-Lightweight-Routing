# app/services/user_service.py
from app.db.crud import create_user, get_user_by_username, get_user_by_email
from app.services.auth_service import hash_password, verify_password, create_access_token
from app.logger import logger


def signup(username: str, email: str, password: str):
    """Register a new user — persists to DB."""
    if get_user_by_username(username):
        return False, "Username already exists", None

    if get_user_by_email(email):
        return False, "Email already exists", None

    hashed_pw = hash_password(password)
    user = create_user(username, email, hashed_pw)

    token = create_access_token({"sub": username, "email": email})
    logger.info("New user registered: %s", username)
    return True, "Signup successful", token


def login(username: str, password: str):
    """Authenticate user and return JWT token."""
    user = get_user_by_username(username)
    if not user:
        return False, "User not found", None

    if not verify_password(password, user.password):
        return False, "Invalid password", None

    token = create_access_token({"sub": username, "email": user.email})
    logger.info("User logged in: %s", username)
    return True, "Login successful", token
