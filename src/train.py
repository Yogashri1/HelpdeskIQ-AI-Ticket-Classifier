"""Train on the training CSV and evaluate on a separate independent test CSV."""

import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
)
from sklearn.pipeline import Pipeline

ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "data" / "support_tickets.csv"
TEST_DATA_PATH = ROOT / "data" / "independent_test_tickets.csv"
ARTIFACTS = ROOT / "artifacts"
MODEL_PATH = ARTIFACTS / "ticket_classifier.joblib"
EXPECTED_CATEGORIES = {"account", "billing", "delivery", "technical"}


def load_data(path: Path = DATA_PATH) -> pd.DataFrame:
    """Load a ticket CSV and validate its ID, text and category columns."""
    if not path.exists():
        raise FileNotFoundError(
            f"Dataset not found: {path}\n"
            "Place the required CSV in the project's data folder."
        )

    df = pd.read_csv(path)
    required = {"ticket_id", "text", "category"}
    missing = required - set(df.columns)
    if missing:
        raise ValueError(f"Dataset is missing required columns: {sorted(missing)}")
    if df[list(required)].isnull().any().any():
        raise ValueError("Dataset contains missing values in required columns.")

    df = df.copy()
    df["ticket_id"] = df["ticket_id"].astype(str).str.strip()
    df["text"] = df["text"].astype(str).str.strip()
    df["category"] = df["category"].astype(str).str.strip().str.lower()

    if df["ticket_id"].eq("").any():
        raise ValueError("Dataset contains empty ticket IDs.")
    if not df["ticket_id"].is_unique:
        raise ValueError("Ticket IDs must be unique within each dataset.")
    if df["text"].eq("").any():
        raise ValueError("Dataset contains empty ticket descriptions.")
    if df["category"].eq("").any():
        raise ValueError("Dataset contains empty category labels.")

    categories = set(df["category"].unique())
    if categories != EXPECTED_CATEGORIES:
        raise ValueError(
            "Expected exactly these categories: "
            + ", ".join(sorted(EXPECTED_CATEGORIES))
        )

    return df


def validate_independent_datasets(train_df: pd.DataFrame, test_df: pd.DataFrame) -> None:
    """Fail if the same ticket ID or normalized description appears in both files."""
    shared_ids = set(train_df["ticket_id"]) & set(test_df["ticket_id"])
    if shared_ids:
        raise ValueError(
            f"Training/test leakage detected: {len(shared_ids)} ticket IDs occur in both files."
        )

    def normalize_text(series: pd.Series) -> set[str]:
        return set(
            series.astype(str)
            .str.casefold()
            .str.replace(r"\s+", " ", regex=True)
            .str.strip()
        )

    shared_text = normalize_text(train_df["text"]) & normalize_text(test_df["text"])
    if shared_text:
        raise ValueError(
            "Training/test leakage detected: "
            f"{len(shared_text)} normalized ticket descriptions occur in both files."
        )


def build_model() -> Pipeline:
    """Create a TF-IDF + Logistic Regression text-classification pipeline."""
    return Pipeline(
        steps=[
            (
                "tfidf",
                TfidfVectorizer(
                    lowercase=True,
                    stop_words="english",
                    ngram_range=(1, 2),
                    min_df=1,
                ),
            ),
            (
                "classifier",
                LogisticRegression(max_iter=1000, class_weight="balanced"),
            ),
        ]
    )


def main() -> None:
    """Fit using only training data and evaluate once on the separate test data."""
    ARTIFACTS.mkdir(parents=True, exist_ok=True)

    train_df = load_data(DATA_PATH)
    test_df = load_data(TEST_DATA_PATH)
    validate_independent_datasets(train_df, test_df)

    x_train = train_df["text"]
    y_train = train_df["category"]
    x_test = test_df["text"]
    y_test = test_df["category"]

    model = build_model()
    model.fit(x_train, y_train)
    predictions = model.predict(x_test)

    baseline = DummyClassifier(strategy="most_frequent")
    baseline.fit(x_train, y_train)
    baseline_predictions = baseline.predict(x_test)

    labels = sorted(EXPECTED_CATEGORIES)
    report = classification_report(
        y_test,
        predictions,
        labels=labels,
        output_dict=True,
        zero_division=0,
    )
    matrix = confusion_matrix(y_test, predictions, labels=labels)

    metrics = {
        "dataset_note": (
            "Both datasets are synthetic. The independent test score is a benchmark "
            "on separately generated synthetic tickets, not verified real-customer performance."
        ),
        "training_dataset_note": (
            "6,000 fictional synthetic tickets used to fit the model."
        ),
        "test_dataset_note": (
            "1,200 separately generated fictional tickets, never used during model fitting."
        ),
        "total_rows": int(len(train_df) + len(test_df)),
        "training_rows": int(len(train_df)),
        "train_rows": int(len(x_train)),
        "test_rows": int(len(x_test)),
        "classes": labels,
        "model_accuracy": float(accuracy_score(y_test, predictions)),
        "model_macro_f1": float(f1_score(y_test, predictions, average="macro")),
        "baseline_accuracy": float(accuracy_score(y_test, baseline_predictions)),
        "classification_report": report,
        "evaluation_method": "Fixed independent test set; no random split.",
        "split": (
            f"Train on all {len(train_df):,} rows in data/support_tickets.csv; "
            f"evaluate on all {len(test_df):,} rows in "
            "data/independent_test_tickets.csv. The test file is not used for fitting."
        ),
        "training_dataset_file": "data/support_tickets.csv",
        "test_dataset_file": "data/independent_test_tickets.csv",
        "model": "TF-IDF (unigrams + bigrams) + Logistic Regression",
    }

    joblib.dump(model, MODEL_PATH)
    (ARTIFACTS / "metrics.json").write_text(
        json.dumps(metrics, indent=2), encoding="utf-8"
    )
    pd.DataFrame(matrix, index=labels, columns=labels).to_csv(
        ARTIFACTS / "confusion_matrix.csv", index_label="actual / predicted"
    )

    print("Training and independent evaluation completed.")
    print(f"Training rows: {len(train_df):,}")
    print(f"Independent test rows: {len(test_df):,}")
    print(f"Model accuracy: {metrics['model_accuracy']:.3%}")
    print(f"Macro F1: {metrics['model_macro_f1']:.3%}")
    print(f"Majority baseline accuracy: {metrics['baseline_accuracy']:.3%}")
    print(f"Saved model: {MODEL_PATH}")
    print(f"Saved metrics and confusion matrix in: {ARTIFACTS}")
    print("Reminder: both datasets are synthetic; this is not real-customer validation.")


if __name__ == "__main__":
    main()
