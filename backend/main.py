"""HTTP API for the HelpdeskIQ ticket-classification demo."""

from contextlib import asynccontextmanager
import json
from pathlib import Path

import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from src.predict import load_model, predict_ticket
from src.train import DATA_PATH, TEST_DATA_PATH

ROOT = Path(__file__).resolve().parents[1]
METRICS_PATH = ROOT / "artifacts" / "metrics.json"
MATRIX_PATH = ROOT / "artifacts" / "confusion_matrix.csv"


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load the trained model once when the API starts."""
    try:
        app.state.model = load_model()
        app.state.model_error = None
    except FileNotFoundError as error:
        app.state.model = None
        app.state.model_error = str(error)
    yield


app = FastAPI(
    title="HelpdeskIQ API",
    description="A small ML API that suggests support-ticket categories.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class PredictionRequest(BaseModel):
    text: str = Field(min_length=1, max_length=3000)


@app.get("/api/health")
def health():
    """Report API and model availability."""
    model_loaded = getattr(app.state, "model", None) is not None
    return {
        "status": "healthy",
        "model_loaded": model_loaded,
        "model_error": getattr(app.state, "model_error", None),
    }


@app.get("/api/summary")
def summary():
    """Return dataset counts and confusion-matrix values for the dashboard."""
    if not DATA_PATH.exists():
        raise HTTPException(status_code=404, detail="Dataset file was not found.")

    data = pd.read_csv(DATA_PATH)
    category_counts = (
        data["category"].value_counts().sort_index().to_dict()
    )
    matrix = []
    labels = []
    if MATRIX_PATH.exists():
        matrix_frame = pd.read_csv(MATRIX_PATH, index_col=0)
        labels = [str(value) for value in matrix_frame.index.tolist()]
        matrix = matrix_frame.values.astype(int).tolist()

    evaluation_examples = 0
    if TEST_DATA_PATH.exists():
        evaluation_examples = int(len(pd.read_csv(TEST_DATA_PATH)))

    return {
        "total_examples": int(len(data)),
        "training_examples": int(len(data)),
        "evaluation_examples": evaluation_examples,
        "category_counts": {str(key): int(value) for key, value in category_counts.items()},
        "categories": sorted(str(value) for value in data["category"].unique()),
        "confusion_labels": labels,
        "confusion_matrix": matrix,
        "dataset_note": (
            "Synthetic tickets only. The training CSV is separate from the "
            "independent synthetic evaluation CSV."
        ),
    }


@app.get("/api/metrics")
def metrics():
    """Return evaluation metrics saved by the training script."""
    if not METRICS_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Metrics were not found. Run the model training script first.",
        )
    try:
        return json.loads(METRICS_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise HTTPException(status_code=500, detail="Could not read model metrics.") from error


@app.post("/api/predict")
def predict(request: PredictionRequest):
    """Predict a category and return the model's class scores."""
    model = getattr(app.state, "model", None)
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="The model is not available. Run train_model.bat and restart the API.",
        )
    try:
        category, confidence, scores = predict_ticket(request.text, model=model)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error

    return {
        "category": category,
        "confidence": confidence,
        "scores": scores,
        "needs_review": confidence < 0.60,
    }
