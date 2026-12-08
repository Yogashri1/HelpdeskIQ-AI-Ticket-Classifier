from fastapi.testclient import TestClient

from backend.main import app


def test_api_health_and_metrics():
    with TestClient(app) as client:
        health = client.get("/api/health")
        metrics = client.get("/api/metrics")

    assert health.status_code == 200
    assert health.json()["status"] == "healthy"
    assert health.json()["model_loaded"] is True
    assert metrics.status_code == 200
    metric_payload = metrics.json()
    assert "model_accuracy" in metric_payload
    assert metric_payload["train_rows"] == 6000
    assert metric_payload["test_rows"] == 1200
    assert metric_payload["evaluation_method"] == "Fixed independent test set; no random split."


def test_api_predicts_a_ticket_category():
    with TestClient(app) as client:
        response = client.post(
            "/api/predict",
            json={"text": "I was charged twice for the same invoice"},
        )

    assert response.status_code == 200
    payload = response.json()
    assert payload["category"] in {"account", "billing", "delivery", "technical"}
    assert 0.0 <= payload["confidence"] <= 1.0
    assert abs(sum(payload["scores"].values()) - 1.0) < 1e-6


def test_api_rejects_an_empty_description():
    with TestClient(app) as client:
        response = client.post("/api/predict", json={"text": "   "})

    assert response.status_code == 400


def test_api_summary_matches_the_practice_dataset():
    with TestClient(app) as client:
        response = client.get("/api/summary")

    assert response.status_code == 200
    payload = response.json()
    assert payload["total_examples"] == 6000
    assert payload["training_examples"] == 6000
    assert payload["evaluation_examples"] == 1200
    assert set(payload["categories"]) == {"account", "billing", "delivery", "technical"}
    assert sum(payload["category_counts"].values()) == 6000
