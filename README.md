# 🛡️ FraudGuard AI: Agentic Multi-Model Fraud Detection System

**FraudGuard AI** is a state-of-the-art, hybrid real-time financial fraud detection platform. It operates by combining a deterministic, rule-based Expert Agent with a predictive Machine Learning classifier (Random Forest) to evaluate transaction streams. The platform stores every evaluated transaction in a persistent database and exposes visual insights through a high-fidelity react dashboard.

---

## 🚀 Key Features

*   **Dual-Engine Hybrid Decision Engine**:
    *   **Machine Learning Guard**: Random Forest model trained on the massive PaySim financial dataset, yielding high-probability classifications of patterns indicative of cash-out fraud.
    *   **Rule-Based Expert Agent**: Evaluates transactions against complex threshold policies (e.g., sudden account drain, transaction mismatch, transfer to specific high-risk channels).
*   **Explainable Security Recommendations**: Rather than returning a cryptic score, the system details exactly *why* a transaction was flagged, which rules were triggered, its ultimate risk categorization (`Low`, `Medium`, `High`), and the exact manual/automated remediation action to take.
*   **Interactive Simulation Sandbox**: Security analysts can input individual transaction specs (amounts, type, sending/receiving balances) to immediately observe the model's logical pathways and decision outcomes.
*   **Batch CSV Processing**: Supports bulk analysis by importing transaction streams to run large-scale verification pipelines instantly.
*   **Sleek Executive Dashboard**: High-end visual interface including interactive risk distribution analysis, active transaction queues, and dynamic system statistics (avg risk rate, total volume).
*   **Persistent Compliance Logging**: Full SQLite database integration storing audit trails for every transaction, prediction, and security alert triggered.

---

## 📐 System Architecture

Below is the design of the transaction evaluation flow:

```mermaid
graph TD
    A[Client UI / CSV Stream] -->|HTTP POST /predict| B[FastAPI Backend Engine]
    B --> C{Hybrid Evaluator}
    C -->|Feature Parsing| D[Machine Learning Model - Random Forest]
    C -->|Threshold Audits| E[Rule-Based Expert Agent]
    D -->|Fraud Probability %| F[Combined Logic Optimizer]
    E -->|Rule Score & Triggers| F
    F -->|Consolidated Verdict| G[(SQLite Database - SQLite/SQLAlchemy)]
    G -->|Persists| G1[transactions]
    G -->|Persists| G2[predictions]
    G -->|Persists| G3[alerts]
    F -->|JSON Response| A
```

---

## 📂 Project Directory Structure

```filepath
fraud-detection-agentic-ai/
├── backend/
│   ├── app/
│   │   ├── database.py       # SQLite engine connection & session management
│   │   ├── main.py           # FastAPI endpoints, combined decision framework, rule agent
│   │   └── models.py         # SQLAlchemy DBTransaction, DBPrediction, DBAlert schemas
│   ├── ml/
│   │   ├── train_model.py    # Training pipeline using Random Forest on PaySim
│   │   └── model.pkl         # Serialized Random Forest model & LabelEncoder dictionary
│   ├── requirements.txt      # Python packages (FastAPI, scikit-learn, pandas, SQLAlchemy)
│   └── fraudguard.db         # Persistent SQLite database storing all evaluation logs
├── dataset/
│   └── paysim.csv            # Mobile money synthetic transaction dataset (493 MB)
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── api.js        # Axios API client pointing to http://127.0.0.1:8000
    │   ├── components/
    │   │   └── Layout.jsx    # Premium Navigation Sidebar and layout container
    │   ├── pages/
    │   │   ├── Dashboard.jsx # Visual dashboards, status checks, and live queues
    │   │   ├── PredictTransaction.jsx # Interactive sandbox simulator
    │   │   ├── UploadCSV.jsx # Batch file uploader
    │   │   └── Alerts.jsx    # Real-time list of generated security alerts
    │   ├── App.jsx           # App routing configurations
    │   ├── index.css         # Styling system & custom Tailwind tokens
    │   └── main.jsx          # React app entry point
    ├── package.json          # Frontend packages (React 19, Recharts, Lucide, Tailwind 4)
    └── vite.config.js        # Vite bundler configurations
```

---

## 💾 Database Schema

The SQLite database (`fraudguard.db`) has three main tables with relations:

```mermaid
erDiagram
    transactions ||--o| predictions : "has one"
    transactions ||--o| alerts : "generates"

    transactions {
        int id PK
        int step
        string type
        float amount
        float oldbalanceOrg
        float newbalanceOrig
        float oldbalanceDest
        float newbalanceDest
        datetime created_at
    }

    predictions {
        int id PK
        int transaction_id FK
        string ml_prediction
        float fraud_probability
        float fraud_probability_percent
        float rule_score
        string rule_risk
        json rules_triggered
        string final_decision
        string risk_level
        string agent_explanation
        string recommended_action
        datetime created_at
    }

    alerts {
        int id PK
        int transaction_id FK
        string title
        string message
        string risk_level
        string status
        datetime created_at
    }
```

---

## ⚙️ Setup & Installation

### Prerequisites
*   **Python 3.10+**
*   **Node.js 18+ & npm**

---

### 1. Backend Setup

1.  **Navigate into the backend directory**:
    ```bash
    cd backend
    ```

2.  **Create and activate a virtual environment**:
    *   **Windows**:
        ```powershell
        python -m venv venv
        .\venv\Scripts\activate
        ```
    *   **macOS/Linux**:
        ```bash
        python3 -m venv venv
        source venv/bin/activate
        ```

3.  **Install dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

4.  *(Optional)* **Train/Retrain the ML Model**:
    If `backend/ml/model.pkl` is missing or you want to update it using the dataset at `dataset/paysim.csv`:
    ```bash
    python ml/train_model.py
    ```

5.  **Run the FastAPI Application**:
    ```bash
    uvicorn app.main:app --reload
    ```
    The API will be available at: **`http://127.0.0.1:8000`**
    Interactive documentation (Swagger UI) is available at: **`http://127.0.0.1:8000/docs`**

---

### 2. Frontend Setup

1.  **Navigate to the frontend directory**:
    ```bash
    cd ../frontend
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Start the Vite development server**:
    ```bash
    npm run dev
    ```
    The UI will be accessible at: **`http://localhost:5173`** (or another port designated by Vite).

---

## 📡 API Reference

### Health Status
*   **Endpoint**: `GET /`
*   **Description**: Verifies if the backend is online and the ML classifier is loaded.
*   **Response**:
    ```json
    {
      "message": "Agentic AI Fraud Detection API is running",
      "model_loaded": true
    }
    ```

### Evaluate Transaction (Predict)
*   **Endpoint**: `POST /predict`
*   **Request Body**:
    ```json
    {
      "step": 1,
      "type": "TRANSFER",
      "amount": 250000.0,
      "oldbalanceOrg": 250000.0,
      "newbalanceOrig": 0.0,
      "oldbalanceDest": 0.0,
      "newbalanceDest": 250000.0
    }
    ```
*   **Response**:
    ```json
    {
      "transaction_id": 1,
      "prediction_id": 1,
      "ml_prediction": "Fraud",
      "fraud_probability": 0.92,
      "fraud_probability_percent": 92.0,
      "rule_score": 100,
      "rule_risk": "High",
      "rules_triggered": [
        "High-risk transaction type",
        "High transaction amount",
        "Sender balance equals amount and became zero",
        "Destination account received the transaction amount"
      ],
      "final_decision": "High Risk Fraud",
      "risk_level": "High",
      "agent_explanation": "Both ML model and rule-based agent detected high-risk patterns. Immediate action required.",
      "recommended_action": "Block transaction & Manual review required"
    }
    ```

### Fetch Statistics
*   **Endpoint**: `GET /dashboard/stats`
*   **Description**: Pulls aggregate totals to feed frontend metric panels.
*   **Response**:
    ```json
    {
      "total_transactions": 150,
      "legitimate_transactions": 120,
      "suspicious_transactions": 20,
      "high_risk_transactions": 10,
      "total_alerts": 30,
      "pending_alerts": 12,
      "average_fraud_probability": 14.5
    }
    ```

### Fetch Alerts
*   **Endpoint**: `GET /alerts`
*   **Description**: Lists all active medium-to-high risk transactions flagged for review.

---

## 🛠️ Technology Stack

*   **Backend**: Python, FastAPI, SQLite, SQLAlchemy, Joblib
*   **Machine Learning**: Scikit-Learn (Random Forest), Pandas, NumPy
*   **Frontend**: React (Vite), Tailwind CSS v4, Lucide React (Icons), Recharts (Visuals), Axios
