# HelpdeskIQ

**Intelligent Support Ticket Classification | Machine Learning · FastAPI · React**

HelpdeskIQ is an ML-powered support ticket classification application that analyzes natural-language ticket descriptions and predicts the most relevant support category.

The application combines a TF-IDF feature extraction pipeline and Logistic Regression classifier with a FastAPI backend and a React-based dashboard. It provides category predictions, class-level scores, model evaluation insights, and session-based prediction history through a unified local web interface.

> **Evaluation transparency:** The current model is trained on 6,000 synthetic support-ticket examples and evaluated on a separate set of 1,200 independently generated synthetic examples. The reported metrics represent performance on this synthetic evaluation set, not verified performance on real customer support data.

---

## Table of Contents

- [Key Capabilities](#key-capabilities)
- [Application Preview](#application-preview)
- [How It Works](#how-it-works)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Using the Application](#using-the-application)
- [Testing the Classifier](#testing-the-classifier)
- [Model Evaluation](#model-evaluation)
- [API Reference](#api-reference)
- [Running Tests](#running-tests)
- [Retraining the Model](#retraining-the-model)
- [Configuration and Requirements](#configuration-and-requirements)
- [Limitations](#limitations)
- [Future Engineering Improvements](#future-engineering-improvements)
- [Responsible Use](#responsible-use)

---

## Key Capabilities

### Machine Learning
- Natural-language ticket classification across four support categories.
- TF-IDF text representation using unigram and bigram features.
- Logistic Regression classification pipeline.
- Majority-class baseline for evaluation comparison.
- Independent test-set evaluation.
- Accuracy, macro F1, precision, recall, and confusion matrix reporting.
- Saved model artifacts for application inference.

### Interactive Dashboard
- Overview of the classification system and dataset.
- Interactive ticket classification interface.
- Category-level prediction score visualization.
- Low-score review reminders to encourage manual verification.
- Model performance and evaluation insights.
- Session-based prediction history.
- CSV export and clear-history functionality.
- Responsive interface with accessible typography and contrast.

### Backend and Integration
- FastAPI-based prediction service.
- Separate API endpoints for health, summary, metrics, and predictions.
- Model loading through Joblib.
- Frontend-to-backend integration through HTTP requests.

---

## Application Preview

The dashboard contains five primary sections:

| Section | Purpose |
|---|---|
| Overview | Displays dataset information and model performance |
| Ticket Classifier | Accepts ticket descriptions and generates category predictions |
| Model Insights | Presents evaluation metrics and confusion matrix |
| Prediction History | Displays and exports predictions from the current session |
| Project Guide | Explains the workflow, setup, and application limitations |

### Add your screenshots

Create a folder named `screenshots` in the project root.

Recommended screenshot files:

```text
screenshots/
├── overview.png
├── ticket-classifier.png
├── prediction-result.png
├── model-insights.png
└── prediction-history.png
```

After capturing the screenshots, add them to this repository and use the following Markdown to display them:

```markdown
### Dashboard Overview
![HelpdeskIQ Dashboard](screenshots/overview.png)

### Ticket Classification
![Ticket Classifier](screenshots/ticket-classifier.png)

### Prediction Result
![Classification Result](screenshots/prediction-result.png)

### Model Insights
![Model Evaluation](screenshots/model-insights.png)

### Prediction History
![Prediction History](screenshots/prediction-history.png)
```

Replace these image references with the screenshots you actually capture. Do not add placeholder images as if they were real application screenshots.

---

## How It Works

HelpdeskIQ follows a conventional supervised machine-learning inference workflow.

1. A user enters a support-ticket description through the React interface.
2. The frontend sends the description to the FastAPI prediction endpoint.
3. The backend passes the input through the saved TF-IDF and Logistic Regression pipeline.
4. The classifier generates a predicted category and class-level scores.
5. The API returns the prediction result to the frontend.
6. The dashboard displays the predicted category, scores, and a review reminder when the top score is low.

### Supported Categories

| Category | Typical ticket subject |
|---|---|
| `account` | Login problems, password resets, account access |
| `billing` | Invoices, duplicate charges, refunds, payment issues |
| `delivery` | Shipment tracking, delayed orders, delivery problems |
| `technical` | Application errors, system failures, technical issues |

The model predicts one of these four predefined categories. It does not create, assign, resolve, or automatically route support tickets.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Programming Language | Python, JavaScript |
| Data Processing | Pandas |
| Machine Learning | scikit-learn |
| Feature Extraction | TF-IDF Vectorizer |
| Classification | Logistic Regression |
| Model Persistence | Joblib |
| Backend | FastAPI, Uvicorn |
| Frontend | React, Vite |
| Testing | Pytest |
| Development Environment | Visual Studio Code |

---

## Architecture

```text
                  USER
                   |
                   v
          REACT + VITE DASHBOARD
                   |
             HTTP Request
                   |
                   v
             FASTAPI BACKEND
                   |
                   v
          SAVED ML PIPELINE
                   |
          +--------+--------+
          |                 |
          v                 v
      TF-IDF          LOGISTIC REGRESSION
          |                 |
          +--------+--------+
                   |
                   v
          PREDICTED CATEGORY
          + CLASS-LEVEL SCORES
                   |
                   v
           JSON API RESPONSE
                   |
                   v
          DASHBOARD RESULT
```

### Model Training and Evaluation

Training and evaluation are kept separate:

```text
data/support_tickets.csv
       |
       v
  DATA VALIDATION
       |
       v
  TF-IDF + LOGISTIC REGRESSION
       |
       v
  TRAINED MODEL
       |
       v
  INDEPENDENT TEST EVALUATION
       |
       v
  METRICS + CONFUSION MATRIX
       |
       v
  SAVED MODEL ARTIFACTS
```

The independent test dataset is not used to fit the classifier.

---

## Project Structure

```text
HelpdeskIQ/
│
├── artifacts/
│   ├── confusion_matrix.csv
│   ├── metrics.json
│   └── ticket_classifier.joblib
│
├── backend/
│   ├── __init__.py
│   └── main.py
│
├── data/
│   ├── README.md
│   ├── support_tickets.csv
│   └── independent_test_tickets.csv
│
├── docs/
│   ├── PROJECT_NOTES.md
│   └── RESUME_BULLET_GUIDANCE.md
│
├── frontend/
│   ├── public/
│   │   └── logo.svg
│   ├── src/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── src/
│   ├── __init__.py
│   ├── explore.py
│   ├── predict.py
│   └── train.py
│
├── tests/
│   ├── test_api.py
│   ├── test_data.py
│   └── test_model.py
│
├── .gitignore
├── requirements.txt
├── requirements-dev.txt
├── setup_windows.bat
├── OPEN_SETUP.bat
├── train_model.bat
├── run_app.bat
├── run_tests.bat
├── START_HERE.txt
└── README.md
```

---

## Getting Started

### Prerequisites

The following software is required:

| Software | Requirement |
|---|---|
| Operating System | Windows 10 / Windows 11 |
| Python | 3.11–3.14 |
| Node.js | 20 or newer |
| npm | Included with Node.js |
| Git | Recommended for version control |
| Visual Studio Code | Recommended development environment |

Internet access is required during initial dependency installation.

### 1. Download the repository

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/HelpdeskIQ-ML-Ticket-Classifier.git
```

Navigate into the project:

```bash
cd HelpdeskIQ-ML-Ticket-Classifier
```

Alternatively, download the repository as a ZIP from GitHub and extract it.

### 2. Run the Windows setup

Double-click:

```text
OPEN_SETUP.bat
```

This opens the setup process in a persistent Command Prompt window.

The setup script is designed to:

1. Verify the required Python and Node.js installations.
2. Create the local Python virtual environment.
3. Install Python dependencies.
4. Install frontend npm dependencies.
5. Train the machine-learning pipeline and generate the model artifacts.

Wait until the setup script reports:

```text
Setup completed.
```

If setup fails, keep the Command Prompt window open and inspect the error message before proceeding.

### 3. Start HelpdeskIQ

Double-click:

```text
run_app.bat
```

The application starts the backend API and frontend development server in separate terminal windows.

Open the dashboard:

**http://127.0.0.1:5173**

The backend API documentation is available at:

**http://127.0.0.1:8000/docs**

Keep both service windows open while using the application.

To stop the application, close the API and dashboard terminal windows.

---

## Manual Setup in VS Code

If you prefer to configure the environment manually, open the extracted project folder in VS Code.

Open the integrated terminal using:

```text
Terminal → New Terminal
```

Run the following commands from the project root.

### 1. Create the Python environment

```powershell
py -3.14 -m venv .venv
```

If you use another supported Python version, replace `-3.14` accordingly.

### 2. Install Python dependencies

```powershell
.\.venv\Scripts\python.exe -m pip install --upgrade pip
```

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
```

### 3. Train the model

```powershell
.\.venv\Scripts\python.exe -m src.train
```

### 4. Install frontend dependencies

```powershell
cd frontend
npm install
```

### 5. Start the backend

Open a new VS Code terminal and navigate to the project root.

Run:

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

### 6. Start the frontend

In another terminal:

```powershell
cd frontend
npm run dev
```

Open:

**http://127.0.0.1:5173**

---

## Using the Application

### 1. Overview

The Overview page provides a high-level summary of:

- Training dataset size.
- Independent test dataset size.
- Model accuracy and macro F1.
- Category distribution.
- Classification workflow.

### 2. Ticket Classifier

Navigate to **Ticket Classifier** from the dashboard.

1. Enter a fictional support-ticket description.
2. Select **Predict Category**.
3. Wait for the API response.
4. Review the predicted category.
5. Examine the class-level scores.
6. Follow the review reminder if the top score is low.

The application provides a prediction to assist categorization. The result should not be treated as a guaranteed classification.

### 3. Model Insights

The Model Insights page presents:

- Independent test accuracy.
- Macro F1 score.
- Majority-class baseline.
- Per-category precision, recall and F1.
- Confusion matrix.

This section helps evaluate where the classifier performs well and where categories may be confused.

### 4. Prediction History

The Prediction History page displays predictions made during the current browser session.

Available actions:

- Review previous predictions.
- Export prediction history as CSV.
- Clear the current session history.

Prediction history is stored in browser memory and is not persisted to a database.

### 5. Project Guide

The Project Guide provides an overview of the model pipeline, technical stack, setup instructions, and application limitations.

---

## Testing the Classifier

Use fictional examples to explore how the classifier responds to different support-ticket descriptions.

### Example test inputs

**Account**

```text
I cannot log in to my account even after resetting my password.
```

**Billing**

```text
My invoice shows two charges for the same subscription.
```

**Delivery**

```text
My package has not arrived and the tracking status has not changed.
```

**Technical**

```text
The application crashes whenever I try to upload a document.
```

For each example:

1. Open the Ticket Classifier page.
2. Paste the example into the description field.
3. Click Predict Category.
4. Record the predicted category.
5. Compare the result with the intended category.
6. Examine the class-level scores.

### Try more challenging examples

A useful classifier evaluation should also include ambiguous or mixed-topic descriptions.

```text
I paid for my order, but the tracking page still says payment pending.
```

```text
I cannot access my account because the verification page keeps showing an error.
```

```text
The refund was approved, but the amount has not appeared in my bank account.
```

These examples help explore how the model responds when ticket descriptions contain overlapping concepts.

**Important:** These are illustrative test inputs, not guaranteed expected predictions. The actual output depends on the trained model.

---

## Model Evaluation

The model uses a supervised text-classification pipeline.

### Dataset

| Dataset | Examples | Purpose |
|---|---:|---|
| Training dataset | 6,000 | Model fitting |
| Independent test dataset | 1,200 | Final evaluation |
| Total | 7,200 | Synthetic examples |

Both datasets contain four balanced categories:

- Account
- Billing
- Delivery
- Technical

### Training Pipeline

1. Load the training CSV.
2. Validate the required columns and category labels.
3. Load the independent test CSV separately.
4. Check for overlapping ticket IDs and normalized descriptions.
5. Convert text into TF-IDF features.
6. Fit Logistic Regression using training data only.
7. Predict labels for the independent test set.
8. Calculate evaluation metrics.
9. Save the fitted pipeline and evaluation artifacts.

### Evaluation Metrics

The project reports:

| Metric | What it measures |
|---|---|
| Accuracy | Overall proportion of correct predictions |
| Precision | How many predictions for a category are correct |
| Recall | How many actual examples of a category are identified |
| F1 Score | Balance between precision and recall |
| Macro F1 | Average F1 across categories, treating each category equally |
| Confusion Matrix | Distribution of correct and incorrect classifications |

The saved evaluation results are available in:

```text
artifacts/metrics.json
artifacts/confusion_matrix.csv
```

The values shown in the dashboard are generated by the current training pipeline. Retraining the model may change the reported metrics.

### Evaluation Caveat

An independent synthetic test set provides a more meaningful evaluation than simply reporting training accuracy. However, it does not establish generalization to real-world support tickets.

Real-world validation would require a separately sourced, appropriately licensed dataset containing representative support-ticket language and reliable category labels.

---

## API Reference

The FastAPI backend exposes the following endpoints.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Checks API and model availability |
| GET | `/api/summary` | Returns dataset and category summary |
| GET | `/api/metrics` | Returns saved evaluation metrics |
| POST | `/api/predict` | Predicts a support-ticket category |

Interactive API documentation:

**http://127.0.0.1:8000/docs**

### Example Prediction Request

```json
{
  "text": "I was charged twice for the same invoice"
}
```

### Example Usage with Python

```python
import requests

url = "http://127.0.0.1:8000/api/predict"

payload = {
    "text": "I was charged twice for the same invoice"
}

response = requests.post(url, json=payload, timeout=10)

response.raise_for_status()

print(response.json())
```

The response structure is determined by the backend implementation. Refer to `/docs` for the current request and response schemas.

---

## Running Tests

Automated tests are provided for the data validation, model pipeline, and API behavior.

### Windows

Double-click:

```text
run_tests.bat
```

### VS Code Terminal

From the project root:

```powershell
.\.venv\Scripts\python.exe -m pytest -q
```

The tests help verify that the application components behave as expected after changes.

---

## Retraining the Model

To retrain the classifier using the current training dataset:

Double-click:

```text
train_model.bat
```

Or execute:

```powershell
.\.venv\Scripts\python.exe -m src.train
```

The training script regenerates the model and evaluation artifacts under `artifacts/`.

Restart the FastAPI service after retraining so that it loads the newly generated model.

The independent test CSV should remain separate from model fitting.

---

## Configuration and Requirements

The primary Python dependencies are defined in:

```text
requirements.txt
requirements-dev.txt
```

Frontend dependencies are defined in:

```text
frontend/package.json
```

The `.gitignore` file excludes local development artifacts such as virtual environments, installed frontend packages, generated build directories, and local environment files.

The application currently runs as a local development system using loopback addresses:

```text
127.0.0.1:5173
127.0.0.1:8000
```

---

## Limitations

HelpdeskIQ is a classification prototype, not a complete helpdesk management platform.

Current limitations include:

- Only four predefined ticket categories are supported.
- The datasets are synthetic rather than real customer support records.
- Prediction scores are not calibrated probabilities or guarantees of correctness.
- There is no authentication or role-based access control.
- There is no persistent database.
- Prediction history is limited to the current browser session.
- There is no ticket creation, assignment, or resolution workflow.
- There is no email, messaging, or external helpdesk integration.
- The API is intended for local development and is not production-hardened.

---

## Future Engineering Improvements

Potential areas for further development include:

- Evaluation using appropriately licensed real-world support-ticket datasets.
- Confidence calibration and systematic threshold selection.
- Human-in-the-loop review and correction workflows.
- Persistent prediction history and database integration.
- Authentication and role-based access control.
- Model monitoring and prediction-drift analysis.
- Containerized deployment and automated CI testing.
- Integration with external helpdesk platforms.

These are potential extensions and are not represented as implemented functionality.

---

## Responsible Use

- Use fictional or appropriately licensed data when testing.
- Do not submit private customer information.
- Review predictions before using them in an operational workflow.
- Do not interpret model scores as guaranteed confidence.
- Preserve the synthetic-data and evaluation limitations when reporting results.

---

## License

Add a license file if you intend to distribute this repository under a specific open-source license. Until then, no particular open-source license is implied.

---

**HelpdeskIQ — From natural-language support requests to structured category suggestions.**