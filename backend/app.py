import os
import io
import base64
import numpy as np
import tensorflow as tf
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for all domains

# Load model at startup
MODEL_PATH = os.path.join(os.path.dirname(__file__), "dfu_model.keras")
model = None

def load_model():
    global model
    if model is None:
        print("Loading DFU model...")
        try:
            model = tf.keras.models.load_model(MODEL_PATH)
            print("✅ Model loaded successfully!")
        except Exception as e:
            print(f"❌ Failed to load model: {e}")
    return model

# Pre-load model on startup to avoid delay on first request
load_model()

def preprocess_image(image_data_url):
    """Preprocess base64 image for model input"""
    # Remove data URL prefix if present
    if "," in image_data_url:
        image_data_url = image_data_url.split(",")[1]
    
    # Decode base64
    image_bytes = base64.b64decode(image_data_url)
    image = Image.open(io.BytesIO(image_bytes))
    
    # Convert to RGB if necessary
    if image.mode != "RGB":
        image = image.convert("RGB")
    
    # Resize to 224x224 (matching training size)
    image = image.resize((224, 224))
    
    # Convert to numpy array and normalize
    img_array = np.array(image) / 255.0
    
    # Add batch dimension
    img_array = np.expand_dims(img_array, axis=0)
    
    return img_array

@app.route("/", methods=["GET"])
def home():
    """Root endpoint for health check"""
    return jsonify({
        "status": "online",
        "service": "DFU Analysis API",
        "model_loaded": model is not None
    })

@app.route("/health", methods=["GET"])
def health():
    """Health check endpoint"""
    return jsonify({"status": "ok", "model_loaded": model is not None})

@app.route("/predict", methods=["POST"])
def predict():
    """Predict health score from foot image"""
    try:
        data = request.json
        image_data = data.get("image")
        
        if not image_data:
            return jsonify({"error": "No image provided"}), 400
        
        # Load model if not loaded (should be loaded on startup)
        current_model = load_model()
        
        if not current_model:
            return jsonify({"error": "Model not available"}), 503
        
        # Preprocess image
        img_array = preprocess_image(image_data)
        
        # Predict
        prediction = current_model.predict(img_array, verbose=0)
        health_score = float(prediction[0][0])  # 0-1 score
        
        # Convert to percentage
        health_percentage = health_score * 100
        
        # Confidence based on how far from 0.5
        confidence = abs(health_score - 0.5) * 2 * 100
        confidence = max(60, min(95, confidence))  # Clamp between 60-95%
        
        return jsonify({
            "healthPercentage": health_percentage,
            "confidence": confidence,
            "isModelPrediction": True
        })
        
    except Exception as e:
        print(f"Prediction error: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    # Get port from environment variable (required for Render)
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
