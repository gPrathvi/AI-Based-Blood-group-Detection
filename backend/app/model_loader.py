import os
from tensorflow.keras.models import load_model

# Correct path to the trained model
MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "model", "model.h5")

# Load the model once
try:
    model = load_model(MODEL_PATH)
    print(f"[OK] Model loaded successfully from {MODEL_PATH}")
except Exception as e:
    print(f"[ERROR] Error loading model: {e}")
    model = None

def get_model():
    return model
