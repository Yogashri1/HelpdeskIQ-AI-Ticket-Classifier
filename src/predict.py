"""Load the trained ticket classifier and predict one ticket category."""

from pathlib import Path

import joblib

ROOT = Path(__file__).resolve().parents[1]
MODEL_PATH = ROOT / "artifacts" / "ticket_classifier.joblib"


def load_model():
    """Load the model created by ``python -m src.train``."""
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            "Model file not found. Run `python -m src.train` from the project folder first."
        )
    return joblib.load(MODEL_PATH)


def predict_ticket(text, model=None):
    """Return ``(category, probability, score_map)`` for a ticket description."""
    if text is None:
        raise ValueError("Please enter a ticket description.")

    clean_text = str(text).strip()
    if not clean_text:
        raise ValueError("Please enter a ticket description.")

    if model is None:
        model = load_model()

    category = model.predict([clean_text])[0]
    probabilities = model.predict_proba([clean_text])[0]
    classes = model.named_steps["classifier"].classes_
    score_map = {
        label: float(score)
        for label, score in zip(classes, probabilities)
    }
    confidence = score_map[category]

    return category, confidence, score_map
