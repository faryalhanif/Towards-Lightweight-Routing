from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from app.services.user_service import signup, login

router = APIRouter(prefix="/auth", tags=["Auth"])

class SignupRequest(BaseModel):
    username: str
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    username: str
    password: str

@router.post("/signup")
def signup_api(data: SignupRequest):
    ok, msg, token = signup(data.username, data.email, data.password)
    if not ok:
        raise HTTPException(status_code=400, detail=msg)
    return {
        "success": True,
        "message": msg,
        "token": token,
        "username": data.username,
        "email": data.email
    }

@router.post("/login")
def login_api(data: LoginRequest):
    ok, msg, token = login(data.username, data.password)
    if not ok:
        raise HTTPException(status_code=401, detail=msg)
    return {
        "success": True,
        "message": msg,
        "token": token,
        "username": data.username
    }
