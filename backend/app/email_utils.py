from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.database import SessionLocal, User
from app.email_utils import send_otp_email, generate_otp
import bcrypt

router = APIRouter()

class SignupRequest(BaseModel):
    email: str
    password: str

class VerifyRequest(BaseModel):
    email: str
    otp: str

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/signup")
def signup(data: SignupRequest):
    db = SessionLocal()
    existing_user = db.query(User).filter(User.email == data.email).first()
    if existing_user:
        db.close()
        raise HTTPException(status_code=400, detail="User already exists")

    hashed_pwd = bcrypt.hashpw(data.password.encode(), bcrypt.gensalt()).decode()
    otp = generate_otp()

    new_user = User(email=data.email, password=hashed_pwd, otp=otp, is_verified=False)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    db.close()

    try:
        send_otp_email(data.email, otp)
    except:
        raise HTTPException(status_code=500, detail="Failed to send OTP email")

    return {"message": "Signup successful. OTP sent to your email."}

@router.post("/verify")
def verify_otp(data: VerifyRequest):
    db = SessionLocal()
    user = db.query(User).filter(User.email == data.email).first()
    if not user:
        db.close()
        raise HTTPException(status_code=404, detail="User not found")

    if user.otp != data.otp:
        db.close()
        raise HTTPException(status_code=400, detail="Invalid OTP")

    user.is_verified = True
    user.otp = None
    db.commit()
    db.close()

    return {"message": "Email verified successfully."}

@router.post("/login")
def login(data: LoginRequest):
    db = SessionLocal()
    user = db.query(User).filter(User.email == data.email).first()
    if not user:
        db.close()
        raise HTTPException(status_code=404, detail="User not found")

    if not user.is_verified:
        db.close()
        raise HTTPException(status_code=401, detail="Email not verified")

    if not bcrypt.checkpw(data.password.encode(), user.password.encode()):
        db.close()
        raise HTTPException(status_code=401, detail="Invalid password")

    db.close()
    return {"message": "Login successful"}
