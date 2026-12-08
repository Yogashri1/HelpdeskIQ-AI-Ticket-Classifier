# Resume and project-description guidance

Use wording that reflects what is actually implemented and that you can explain.

## Suggested project entry

**HelpdeskIQ — Support Ticket Category Classifier**

- Built a text-classification workflow using TF-IDF features and Logistic Regression to suggest one of four support-ticket categories.
- Exposed the trained model and evaluation metrics through a FastAPI service, with a React + Vite dashboard for predictions and model insights.
- Evaluated the model on a separate 1,200-ticket synthetic test set, reporting accuracy, macro F1, per-category precision/recall and a confusion matrix.

## Technology

Python, Pandas, scikit-learn, TF-IDF, Logistic Regression, FastAPI, Uvicorn, React, Vite, Pytest.

## Important notes

- The 6,000 training tickets and 1,200 independent test tickets are synthetic, not real customer records.
- The test dataset is not used during model fitting. The score describes performance on this synthetic benchmark only.
- Do not claim production deployment, real customer impact, business savings, a live support-system integration, user authentication or role-based dashboards.
- Be prepared to explain data validation, leakage checks, TF-IDF, Logistic Regression, the independent test set, evaluation metrics, API endpoints and the limitations of synthetic data.
