"""
Convert Keras model to TensorFlow.js format
This script uses a direct approach compatible with the current TensorFlow version
"""

import os
import json
import numpy as np
import tensorflow as tf

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BASE_DIR)
MODEL_PATH = os.path.join(BASE_DIR, "dfu_model.keras")
OUTPUT_DIR = os.path.join(PROJECT_DIR, "public", "model")

def convert_model():
    """Convert Keras model to TensorFlow.js format using SavedModel"""
    print("Loading Keras model...")
    model = tf.keras.models.load_model(MODEL_PATH)
    model.summary()
    
    # Save as SavedModel first
    saved_model_dir = os.path.join(BASE_DIR, "saved_model_temp")
    print(f"Saving as SavedModel to {saved_model_dir}...")
    model.save(saved_model_dir, save_format='tf')
    
    print(f"\nSavedModel created successfully!")
    print(f"\nTo convert to TensorFlow.js, you can use an online converter or:")
    print(f"tensorflowjs_converter --input_format=tf_saved_model {saved_model_dir} {OUTPUT_DIR}")
    
    return saved_model_dir

if __name__ == "__main__":
    convert_model()
