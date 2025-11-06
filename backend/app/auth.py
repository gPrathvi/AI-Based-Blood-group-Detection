from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.database import SessionLocal, User
import bcrypt
import smtplib
import random
from email.mime.text import MIMEText

router = APIRouter()

# ✅ Use your actual Gmail + App Password
EMAIL_ADDRESS = "jaigowda65@gmail.com"
EMAIL_PASSWORD = "wyvfazvnvjzniyjx"

# -------------------- Models --------------------

class SignupRequest(BaseModel):
    email: str
    password: str

class VerifyRequest(BaseModel):
    email: str
    otp: str

class LoginRequest(BaseModel):
    email: str
    password: str

# -------------------- OTP Sender --------------------

def send_otp_email(to_email: str, otp: str):
    msg = MIMEText(f"Your OTP is: {otp}")
    msg["Subject"] = "Email Verification OTP"
    msg["From"] = EMAIL_ADDRESS
    msg["To"] = to_email

    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
            server.send_message(msg)
    except Exception as e:
        print("Error sending email:", e)
        raise HTTPException(status_code=500, detail="Failed to send OTP email")

# -------------------- Routes --------------------

@router.post("/signup")
def signup(data: SignupRequest):
    db = SessionLocal()
    existing_user = db.query(User).filter(User.email == data.email).first()
    if existing_user:
        db.close()
        raise HTTPException(status_code=400, detail="User already exists")

    hashed_pwd = bcrypt.hashpw(data.password.encode(), bcrypt.gensalt()).decode()
    otp = str(random.randint(100000, 999999))

    new_user = User(email=data.email, password=hashed_pwd, otp=otp)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    db.close()

    send_otp_email(data.email, otp)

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
