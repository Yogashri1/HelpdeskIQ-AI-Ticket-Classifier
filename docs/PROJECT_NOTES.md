# Project Notes

## Problem statement

Support teams often receive requests about account access, billing, delivery and technical issues. This project explores whether a small supervised-learning model can suggest a category from a short text description.

## Core terms

- **Sample:** one row in the CSV dataset.
- **Feature / input:** the ticket description.
- **Label / target:** the category supplied for that example.
- **Training set:** examples used to fit the model.
- **Independent test set:** a separate CSV of labelled tickets that is never used to fit the model.
- **TF-IDF:** a method that converts words and phrases into numeric weights based on how informative they are in the dataset.
- **Classifier:** the algorithm that predicts a category from the feature values.
- **Accuracy:** the fraction of test predictions that are correct.
- **Precision:** among predictions for a category, the fraction that are correct.
- **Recall:** among actual examples in a category, the fraction the model found.
- **F1-score:** the harmonic mean of precision and recall.
- **Macro F1:** the average F1 across categories, giving each category equal weight.
- **Confusion matrix:** a table showing correct predictions and the categories the model confuses.
- **Baseline:** a simple reference model used to compare the trained classifier against a basic strategy.

## Why TF-IDF and Logistic Regression?

TF-IDF is a straightforward way to represent ticket text numerically. Logistic Regression is a fast, interpretable starting point for a small multi-class text-classification task. This is a classical machine-learning model, not a deep-learning or generative-AI system.

## Responsible interpretation

The project contains 6,000 synthetic training tickets and 1,200 separately generated synthetic test tickets. `src/train.py` fits only on `data/support_tickets.csv` and evaluates on `data/independent_test_tickets.csv`. It also checks for overlapping ticket IDs and normalized descriptions. This is a stronger separation than a random split from one generated dataset, but it is still not real-customer validation. Do not claim business savings, deployment, customer impact or production accuracy. A real deployment would require appropriately sourced and labelled data, privacy review, representative validation, monitoring and a human review process.
