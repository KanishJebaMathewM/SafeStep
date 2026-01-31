"""
Convert Keras model to TensorFlow.js format
Using SavedModel and then manual conversion
"""

import os
import sys
import json
import numpy as np
import tensorflow as tf

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BASE_DIR)
MODEL_PATH = os.path.join(BASE_DIR, "dfu_model.keras")
OUTPUT_DIR = os.path.join(PROJECT_DIR, "public", "model")
SAVED_MODEL_DIR = os.path.join(BASE_DIR, "saved_model_temp")

def convert_model():
    """Convert Keras model by first saving as SavedModel"""
    print(f"Loading Keras model from: {MODEL_PATH}")
    model = tf.keras.models.load_model(MODEL_PATH)
    
    print("\nModel summary:")
    model.summary()
    
    # Save as SavedModel format (TensorFlow's native format)
    print(f"\nSaving as SavedModel to: {SAVED_MODEL_DIR}")
    
    # First clean up any existing saved model
    if os.path.exists(SAVED_MODEL_DIR):
        import shutil
        shutil.rmtree(SAVED_MODEL_DIR)
    
    model.export(SAVED_MODEL_DIR)
    
    print(f"\n✅ SavedModel created successfully at: {SAVED_MODEL_DIR}")
    print(f"\nThe model files are ready. To complete conversion to TensorFlow.js, run:")
    print(f"\ntensorflowjs_converter --input_format=tf_saved_model --output_format=tfjs_graph_model {SAVED_MODEL_DIR} {OUTPUT_DIR}")
    print(f"\nOr use Google Colab with this command to avoid local dependency issues.")
    
    return SAVED_MODEL_DIR

if __name__ == "__main__":
    convert_model()
