"""Print a small exploratory summary of the sample dataset."""

from src.train import load_data


def main():
    df = load_data()
    print("Dataset shape:", df.shape)
    print("\nRows per category:")
    print(df["category"].value_counts().sort_index())
    print("\nExample tickets:")
    print(df[["text", "category"]].head(8).to_string(index=False))


if __name__ == "__main__":
    main()
