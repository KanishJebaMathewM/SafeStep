# DFU Classification Model Training

This directory contains Python scripts to train a diabetic foot ulcer classification model.

## Setup

```bash
# Create virtual environment
python -m venv venv

# Activate (Windows)
.\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run training
python train_model.py
```

## Dataset Structure

Before training, organize images in `../DFU/training_data/`:
```
training_data/
├── healthy/          # Healthy feet (no issues)
├── low_risk/         # Minor calluses, dry skin
├── medium_risk/      # Redness, early ulcers
└── high_risk/        # Severe ulcers, wounds
```
