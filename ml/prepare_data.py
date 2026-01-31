"""
Data Preparation Script
Helps organize the DFU dataset into class folders for training
"""

import os
import shutil
from pathlib import Path

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BASE_DIR)
DFU_DIR = os.path.join(PROJECT_DIR, "DFU")
OUTPUT_DIR = os.path.join(DFU_DIR, "training_data")

# Classes
CLASSES = ["healthy", "low_risk", "medium_risk", "high_risk"]


def create_folder_structure():
    """Create the training data folder structure"""
    print("Creating folder structure...")
    
    for cls in CLASSES:
        cls_path = os.path.join(OUTPUT_DIR, cls)
        os.makedirs(cls_path, exist_ok=True)
        print(f"  ✓ Created: {cls}/")
    
    print(f"\n✅ Folder structure created at: {OUTPUT_DIR}")
    print("\n📋 Classification Guide:")
    print("-" * 50)
    print("HEALTHY:")
    print("  • Normal feet with no visible issues")
    print("  • Clean, healthy skin")
    print("  • (You may need to source these from elsewhere)")
    print()
    print("LOW_RISK:")
    print("  • Minor calluses or corns")
    print("  • Dry skin patches")
    print("  • Minor discoloration")
    print()
    print("MEDIUM_RISK:")
    print("  • Redness or inflammation")
    print("  • Early stage ulcers")
    print("  • Visible skin breakdown starting")
    print()
    print("HIGH_RISK:")
    print("  • Open wounds/ulcers")
    print("  • Severe infection signs")
    print("  • Deep tissue damage")
    print("-" * 50)


def count_images():
    """Count images in each class folder"""
    print("\n📊 Current image counts:")
    total = 0
    for cls in CLASSES:
        cls_path = os.path.join(OUTPUT_DIR, cls)
        if os.path.exists(cls_path):
            images = [f for f in os.listdir(cls_path) 
                     if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp', '.gif'))]
            count = len(images)
            total += count
            status = "✓" if count >= 20 else "⚠️"
            print(f"  {status} {cls}: {count} images")
        else:
            print(f"  ❌ {cls}: folder missing")
    
    print(f"\n  Total: {total} images")
    
    if total < 80:
        print("\n💡 Tip: For better results, aim for 20+ images per class")


def list_source_images():
    """List available source images in DFU folder"""
    print("\n📂 Available source folders:")
    
    for folder in os.listdir(DFU_DIR):
        folder_path = os.path.join(DFU_DIR, folder)
        if os.path.isdir(folder_path) and folder != "training_data":
            # Count images recursively
            count = sum(1 for _ in Path(folder_path).rglob("*") 
                       if _.suffix.lower() in ['.jpg', '.jpeg', '.png', '.webp', '.gif'])
            print(f"  • {folder}: ~{count} images")


def main():
    print("=" * 50)
    print("DFU Dataset Preparation Tool")
    print("=" * 50)
    
    # Create structure
    create_folder_structure()
    
    # List sources
    list_source_images()
    
    # Count current
    count_images()
    
    print("\n📝 Next Steps:")
    print("1. Review images in 'Original Images' and 'TestSet' folders")
    print("2. Manually move/copy images to appropriate class folders")
    print("3. Run this script again to verify counts")
    print("4. Run 'python train_model.py' to train the model")


if __name__ == "__main__":
    main()
