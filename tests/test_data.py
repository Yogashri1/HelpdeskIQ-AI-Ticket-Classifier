from src.train import (
    EXPECTED_CATEGORIES,
    TEST_DATA_PATH,
    load_data,
    validate_independent_datasets,
)


def test_training_dataset_has_expected_columns_and_labels():
    df = load_data()

    assert {"ticket_id", "text", "category"}.issubset(df.columns)
    assert df["ticket_id"].is_unique
    assert df["text"].str.strip().ne("").all()
    assert set(df["category"].unique()) == EXPECTED_CATEGORIES
    assert len(df) == 6000


def test_independent_test_dataset_is_separate_from_training_data():
    train_df = load_data()
    test_df = load_data(TEST_DATA_PATH)

    assert len(test_df) == 1200
    assert set(test_df["category"].unique()) == EXPECTED_CATEGORIES
    validate_independent_datasets(train_df, test_df)
