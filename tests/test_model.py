import pytest

from src.predict import predict_ticket
from src.train import build_model


def small_training_sample():
    texts = [
        "I cannot reset my password",
        "My account login is locked",
        "Please update my account email",
        "I was charged twice for the invoice",
        "The payment receipt has the wrong amount",
        "Please refund the duplicate charge",
        "My package has not arrived",
        "The courier tracking has not updated",
        "The parcel was delivered to the wrong address",
        "The mobile app crashes when opening",
        "The website shows an error after login",
        "The page keeps loading and does not open",
    ]
    labels = [
        "account", "account", "account",
        "billing", "billing", "billing",
        "delivery", "delivery", "delivery",
        "technical", "technical", "technical",
    ]
    return texts, labels


def test_model_can_fit_and_predict():
    texts, labels = small_training_sample()
    model = build_model()
    model.fit(texts, labels)

    category, confidence, score_map = predict_ticket(
        "I need help with a duplicate payment", model
    )

    assert category in set(labels)
    assert 0.0 <= confidence <= 1.0
    assert confidence == pytest.approx(score_map[category])
    assert sum(score_map.values()) == pytest.approx(1.0)


def test_empty_ticket_is_rejected():
    with pytest.raises(ValueError, match="ticket description"):
        predict_ticket("   ", model=build_model())
