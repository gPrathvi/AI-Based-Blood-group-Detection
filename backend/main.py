# main.py

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import smtplib
from email.mime.text import MIMEText
import bcrypt
import random

from app.database import User, SessionLocal, create_user_table
from app.model_loader import get_model

# Create user table if not exists
create_user_table()

# FastAPI instance
app = FastAPI()

# Allow CORS (for frontend communication)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Email credentials (use your Gmail and App Password)
EMAIL_ADDRESS = "jaigowda65@gmail.com"
EMAIL_PASSWORD = "wyvfazvnvjzniyjx"

# Request schemas
class SignupRequest(BaseModel):
    email: str
    password: str

class VerifyRequest(BaseModel):
    email: str
    otp: str

class LoginRequest(BaseModel):
    email: str
    password: str

# Send OTP email
def send_otp_email(to_email: str, otp: str):
    msg = MIMEText(f"Your OTP is: {otp}")
    msg["Subject"] = "Verify Your Email"
    msg["From"] = EMAIL_ADDRESS
    msg["To"] = to_email

    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
            server.send_message(msg)
    except Exception as e:
        print("Email send error:", e)
        raise HTTPException(status_code=500, detail="Failed to send OTP.")

# Signup route
@app.post("/signup")
def signup(data: SignupRequest):
    db = SessionLocal()
    existing_user = db.query(User).filter(User.email == data.email).first()
    if existing_user:
        db.close()
        raise HTTPException(status_code=400, detail="User already exists.")

    otp = str(random.randint(100000, 999999))
    try:
        send_otp_email(data.email, otp)
    except:
        db.close()
        raise HTTPException(status_code=500, detail="OTP email failed.")

    hashed_pw = bcrypt.hashpw(data.password.encode(), bcrypt.gensalt()).decode()
    new_user = User(email=data.email, password=hashed_pw, otp=otp)
    db.add(new_user)
    db.commit()
    db.close()
    return {"message": "OTP sent to your email."}


# OTP verification route
@app.post("/verify")
def verify(data: VerifyRequest):
    db = SessionLocal()
    user = db.query(User).filter(User.email == data.email).first()
    if not user:
        db.close()
        raise HTTPException(status_code=404, detail="User not found.")
    if user.otp != data.otp:
        db.close()
        raise HTTPException(status_code=400, detail="Invalid OTP.")

    user.is_verified = True
    user.otp = None
    db.commit()
    db.close()
    return {"message": "Email verification successful."}

# Login route
@app.post("/login")
def login(data: LoginRequest):
    db = SessionLocal()
    user = db.query(User).filter(User.email == data.email).first()
    if not user:
        db.close()
        raise HTTPException(status_code=404, detail="User not found.")
    if not user.is_verified:
        db.close()
        raise HTTPException(status_code=401, detail="Email not verified.")
    if not bcrypt.checkpw(data.password.encode(), user.password.encode()):
        db.close()
        raise HTTPException(status_code=401, detail="Incorrect password.")

    db.close()
    return {"message": "Login successful"}


# ------------------------------
# Blood Group Prediction Endpoint
# ------------------------------

from fastapi import UploadFile, File
from PIL import Image
import numpy as np
from app.database import User
from app.model_loader import get_model


# Load the trained blood group model
blood_model = get_model()

# Class names must match your dataset
class_names = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

@app.post("/predict")
async def predict_blood_group(file: UploadFile = File(...)):
    try:
        # Open image and preprocess
        image = Image.open(file.file).convert("RGB").resize((224, 224))
        image_array = np.array(image) / 255.0
        image_array = np.expand_dims(image_array, axis=0)  # Add batch dimension

        # Make prediction
        prediction = blood_model.predict(image_array)
        class_index = np.argmax(prediction, axis=1)[0]
        predicted_class = class_names[class_index]

        return {"predicted_blood_group": predicted_class}

    except Exception as e:
        print("Prediction error:", e)
        raise HTTPException(status_code=500, detail="Failed to predict blood group.")
