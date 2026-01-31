"""
Diabetic Foot Ulcer Classification Model Training Script
Uses MobileNetV2 transfer learning for binary classification
Outputs probability score (0-100% healthy)
"""

import os

import json
import shutil
import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.preprocessing.image import ImageDataGenerator

# Configuration
IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 20
LEARNING_RATE = 0.0001

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BASE_DIR)
DATA_DIR = os.path.join(PROJECT_DIR, "DFU", "training_data")
SOURCE_DIR = os.path.join(PROJECT_DIR, "DFU", "Patches")
MODEL_OUTPUT_DIR = os.path.join(PROJECT_DIR, "public", "model")

# Class names for binary classification
# Order matters: index 0 = abnormal (ulcer), index 1 = normal (healthy)
CLASS_NAMES = ["abnormal", "normal"]


def prepare_training_data():
    """Copy and organize images from Patches folder to training_data folder"""
    print("\n📁 Preparing training data...")
    
    # Source folders in Patches
    source_abnormal = os.path.join(SOURCE_DIR, "Abnormal(Ulcer)")
    source_normal = os.path.join(SOURCE_DIR, "Normal(Healthy skin)")
    
    # Target folders
    target_abnormal = os.path.join(DATA_DIR, "abnormal")
    target_normal = os.path.join(DATA_DIR, "normal")
    
    # Create target directories
    os.makedirs(target_abnormal, exist_ok=True)
    os.makedirs(target_normal, exist_ok=True)
    
    # Copy abnormal images
    if os.path.exists(source_abnormal):
        count = 0
        for f in os.listdir(source_abnormal):
            if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')):
                src = os.path.join(source_abnormal, f)
                dst = os.path.join(target_abnormal, f)
                if not os.path.exists(dst):
                    shutil.copy2(src, dst)
                count += 1
        print(f"  ✓ Abnormal (ulcer): {count} images")
    
    # Copy normal images
    if os.path.exists(source_normal):
        count = 0
        for f in os.listdir(source_normal):
            if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')):
                src = os.path.join(source_normal, f)
                dst = os.path.join(target_normal, f)
                if not os.path.exists(dst):
                    shutil.copy2(src, dst)
                count += 1
        print(f"  ✓ Normal (healthy): {count} images")
    
    return True


def check_dataset():
    """Verify dataset structure exists"""
    if not os.path.exists(DATA_DIR):
        print(f"\n⚠️ Training data not found. Preparing from Patches folder...")
        prepare_training_data()
    
    if not os.path.exists(DATA_DIR):
        print(f"\n❌ Dataset not found at: {DATA_DIR}")
        return False
    
    # Check each class folder
    missing = []
    counts = {}
    for cls in CLASS_NAMES:
        cls_path = os.path.join(DATA_DIR, cls)
        if not os.path.exists(cls_path):
            missing.append(cls)
        else:
            images = [f for f in os.listdir(cls_path) 
                     if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp'))]
            counts[cls] = len(images)
    
    if missing:
        print(f"\n❌ Missing class folders: {missing}")
        return False
    
    print("\n📊 Dataset summary:")
    for cls, count in counts.items():
        print(f"  • {cls}: {count} images")
    
    total = sum(counts.values())
    if total < 40:
        print(f"\n⚠️ Warning: Only {total} images found. Recommend at least 50+ per class.")
    
    return True


def create_model():
    """Create MobileNetV2-based binary classification model"""
    # Load pretrained MobileNetV2
    base_model = MobileNetV2(
        weights="imagenet",
        include_top=False,
        input_shape=(*IMG_SIZE, 3)
    )
    
    # Freeze base model
    base_model.trainable = False
    
    # Build model
    inputs = keras.Input(shape=(*IMG_SIZE, 3))
    
    # Preprocessing
    x = keras.applications.mobilenet_v2.preprocess_input(inputs)
    
    # Base model
    x = base_model(x, training=False)
    
    # Classification head
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.3)(x)
    x = layers.Dense(128, activation="relu")(x)
    x = layers.Dropout(0.2)(x)
    
    # Binary output with sigmoid (outputs probability 0-1)
    # 0 = abnormal (ulcer), 1 = normal (healthy)
    outputs = layers.Dense(1, activation="sigmoid", name="predictions")(x)
    
    model = keras.Model(inputs, outputs)
    
    return model, base_model


def train():
    """Main training function"""
    print("=" * 50)
    print("DFU Classification Model Training")
    print("Binary: Healthy vs Ulcer (outputs % healthy)")
    print("=" * 50)
    
    # Check dataset
    if not check_dataset():
        return
    
    # Data augmentation for training
    train_datagen = ImageDataGenerator(
        rescale=1./255,
        rotation_range=20,
        width_shift_range=0.2,
        height_shift_range=0.2,
        shear_range=0.15,
        zoom_range=0.15,
        horizontal_flip=True,
        fill_mode="nearest",
        validation_split=0.2
    )
    
    # Training data
    print("\n📁 Loading training data...")
    train_generator = train_datagen.flow_from_directory(
        DATA_DIR,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode="binary",  # Binary classification
        subset="training",
        classes=CLASS_NAMES
    )
    
    # Validation data
    val_generator = train_datagen.flow_from_directory(
        DATA_DIR,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode="binary",  # Binary classification
        subset="validation",
        classes=CLASS_NAMES
    )
    
    print(f"\n🏗️ Building binary classification model...")
    print("  Output: sigmoid (0 = abnormal, 1 = healthy)")
    model, base_model = create_model()
    
    # Compile with binary crossentropy
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=LEARNING_RATE),
        loss="binary_crossentropy",
        metrics=["accuracy"]
    )
    
    model.summary()
    
    # Callbacks
    callbacks = [
        keras.callbacks.EarlyStopping(
            monitor="val_loss",
            patience=5,
            restore_best_weights=True
        ),
        keras.callbacks.ReduceLROnPlateau(
            monitor="val_loss",
            factor=0.5,
            patience=3,
            min_lr=1e-7
        )
    ]
    
    # Train
    print("\n🚀 Starting training...")
    history = model.fit(
        train_generator,
        validation_data=val_generator,
        epochs=EPOCHS,
        callbacks=callbacks
    )
    
    # Fine-tune base model
    print("\n🔧 Fine-tuning base model...")
    base_model.trainable = True
    
    # Freeze first 100 layers
    for layer in base_model.layers[:100]:
        layer.trainable = False
    
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=LEARNING_RATE / 10),
        loss="binary_crossentropy",
        metrics=["accuracy"]
    )
    
    history_fine = model.fit(
        train_generator,
        validation_data=val_generator,
        epochs=10,
        callbacks=callbacks
    )
    
    # Evaluate
    print("\n📈 Final evaluation...")
    val_loss, val_acc = model.evaluate(val_generator)
    print(f"Validation accuracy: {val_acc:.2%}")
    
    # Save model in multiple formats
    print(f"\n💾 Saving model...")
    os.makedirs(MODEL_OUTPUT_DIR, exist_ok=True)
    
    # Save as .keras format (native Keras 3 format)
    keras_model_path = os.path.join(BASE_DIR, "dfu_model.keras")
    model.save(keras_model_path)
    print(f"  ✓ Saved Keras model: {keras_model_path}")
    
    # Save as H5 format (legacy, more compatible)
    h5_model_path = os.path.join(BASE_DIR, "dfu_model.h5")
    try:
        model.save(h5_model_path, save_format='h5')
        print(f"  ✓ Saved H5 model: {h5_model_path}")
    except Exception as e:
        print(f"  ⚠️ Could not save H5 format: {e}")
    
    # Convert to TensorFlow.js format
    print(f"\n🔄 Converting to TensorFlow.js format...")
    try:
        import subprocess
        result = subprocess.run([
            os.path.join(BASE_DIR, "venv", "Scripts", "tensorflowjs_converter"),
            "--input_format=keras",
            keras_model_path,
            MODEL_OUTPUT_DIR
        ], capture_output=True, text=True)
        
        if result.returncode == 0:
            print(f"  ✓ TensorFlow.js model saved to: {MODEL_OUTPUT_DIR}")
        else:
            print(f"  ⚠️ Conversion warning: {result.stderr}")
            print("  The .keras model was saved. You can convert it manually.")
    except Exception as e:
        print(f"  ⚠️ Could not convert to TensorFlow.js: {e}")
        print("  The .keras model was saved. You can convert it manually with:")
        print(f"  tensorflowjs_converter --input_format=keras {keras_model_path} {MODEL_OUTPUT_DIR}")
    
    # Save class info for frontend
    model_info = {
        "classes": {
            "0": "abnormal",
            "1": "normal"
        },
        "description": "Binary DFU classification model. Output is probability of being healthy (0-1). Higher = healthier.",
        "input_size": [224, 224, 3],
        "output": "sigmoid probability (0 = ulcer, 1 = healthy)"
    }
    with open(os.path.join(MODEL_OUTPUT_DIR, "model_info.json"), "w") as f:
        json.dump(model_info, f, indent=2)
    
    print("\n✅ Training complete!")
    print(f"Model saved to: {MODEL_OUTPUT_DIR}")
    print("\nModel output interpretation:")
    print("  • 0.00 - 0.40 = High risk (likely ulcer)")
    print("  • 0.40 - 0.70 = Medium risk (uncertain)")
    print("  • 0.70 - 1.00 = Low risk (likely healthy)")
    print("\nNext steps:")
    print("1. Run 'npm run dev' to start the app")
    print("2. The app will now use the trained model for analysis")


if __name__ == "__main__":
    train()

