from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel
import joblib
import os
import pandas as pd
from typing import List
from datetime import datetime, timezone

from app.database import engine, get_db
from app.models import Base, DBTransaction, DBPrediction, DBAlert
from app.routes.scan_routes import router as scan_router

# Initialize DB
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Agentic AI Fraud Detection API")

# Register Blockchain scanner router
app.include_router(scan_router, prefix="/api/scan", tags=["Blockchain Security Scanner"])


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_origin_regex="https?://.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Model path
MODEL_PATH = os.path.join(os.path.dirname(__file__), "../ml/model.pkl")

# Load model and label encoder
model_data = None
def load_model():
    global model_data
    if os.path.exists(MODEL_PATH):
        try:
            model_data = joblib.load(MODEL_PATH)
            print("Model loaded successfully!")
        except Exception as e:
            print(f"Error loading model: {e}")
    else:
        print(f"Warning: Model file not found at {MODEL_PATH}. Prediction endpoint will be disabled.")

# Load model on startup
load_model()

class Transaction(BaseModel):
    step: int
    type: str
    amount: float
    oldbalanceOrg: float
    newbalanceOrig: float
    oldbalanceDest: float
    newbalanceDest: float

def rule_based_agent(transaction: Transaction):
    """
    Rule-based agent to detect suspicious patterns.
    Returns: (rule_score, rule_risk, rules_triggered)
    """
    score = 0
    triggered = []
    
    # Rule 1: High-risk transaction type
    if transaction.type in ['TRANSFER', 'CASH_OUT']:
        score += 20
        triggered.append("High-risk transaction type")
        
    # Rule 2: High transaction amount
    if transaction.amount >= 200000:
        score += 20
        triggered.append("High transaction amount")
        
    # Rule 3: Sender balance became zero after transaction
    if transaction.oldbalanceOrg > 0 and transaction.newbalanceOrig == 0:
        if abs(transaction.oldbalanceOrg - transaction.amount) < 0.01:
            score += 50
            triggered.append("Sender balance equals amount and became zero")
        else:
            score += 15
            triggered.append("Sender balance became zero after transaction")
            
    # Rule 4: Destination account received the transaction amount
    dest_diff = transaction.newbalanceDest - transaction.oldbalanceDest
    if transaction.amount > 0 and abs(dest_diff - transaction.amount) < 0.01:
        score += 20
        triggered.append("Destination account received the transaction amount")
        
    risk_level = "Low"
    if score >= 60:
        risk_level = "High"
    elif score >= 30:
        risk_level = "Medium"
        
    return min(score, 100), risk_level, triggered

@app.get("/")
def home():
    if model_data is None:
        load_model()
        
    return {
        "message": "Agentic AI Fraud Detection API is running",
        "model_loaded": model_data is not None
    }

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "message": "Fraud detection backend is running"
    }


@app.post("/predict")
def predict(transaction: Transaction, db: Session = Depends(get_db)):
    global model_data
    if model_data is None:
        load_model()
        if model_data is None:
            raise HTTPException(status_code=503, detail="Model not loaded. Please train the model first.")
    
    try:
        # 1. ML Model Prediction
        data = transaction.dict()
        df = pd.DataFrame([data])
        
        # Encode transaction type
        le = model_data['label_encoder']
        df['type'] = le.transform(df['type'])
        
        # Make prediction and get class probabilities
        model = model_data['model']
        probabilities = model.predict_proba(df)[0]
        classes = list(model.classes_)
        
        # Fix: Find the correct index for class 1 (Fraud)
        try:
            fraud_index = classes.index(1)
            fraud_probability = float(probabilities[fraud_index])
        except ValueError:
            # Fallback if class 1 is not in the model classes (unlikely)
            fraud_probability = 0.0
        
        # 2. Rule-Based Agent Evaluation
        rule_score, rule_risk, rules_triggered = rule_based_agent(transaction)
        
        # 3. Decision Logic (Combining ML + Rules)
        final_decision = "Legitimate"
        risk_level = "Low"
        recommended_action = "Allow transaction"
        explanation = "The transaction appears safe based on both ML patterns and business rules."
        
        if fraud_probability >= 0.70 or rule_score >= 60:
            final_decision = "High Risk Fraud"
            risk_level = "High"
            recommended_action = "Block transaction & Manual review required"
            if fraud_probability >= 0.70 and rule_score >= 60:
                explanation = "Both ML model and rule-based agent detected high-risk patterns. Immediate action required."
            elif fraud_probability >= 0.70:
                explanation = "Machine learning model identified highly suspicious behavior matching known fraud profiles."
            else:
                explanation = f"Rule-based agent triggered high-risk warnings: {', '.join(rules_triggered)}."
                
        elif fraud_probability >= 0.40 or rule_score >= 30:
            final_decision = "Suspicious - Manual Review Required"
            risk_level = "Medium"
            recommended_action = "Hold for manual review"
            explanation = "Transaction flagged for potential fraud. Pattern requires human investigation."
            
        # --- Database Persistence ---
        db_txn = DBTransaction(**transaction.dict())
        db.add(db_txn)
        db.commit()
        db.refresh(db_txn)

        db_pred = DBPrediction(
            transaction_id=db_txn.id,
            ml_prediction="Fraud" if fraud_probability > 0.5 else "Legitimate",
            fraud_probability=round(fraud_probability, 4),
            fraud_probability_percent=round(fraud_probability * 100, 2),
            rule_score=rule_score,
            rule_risk=rule_risk,
            rules_triggered=rules_triggered,
            final_decision=final_decision,
            risk_level=risk_level,
            agent_explanation=explanation,
            recommended_action=recommended_action
        )
        db.add(db_pred)
        db.commit()
        db.refresh(db_pred)

        if risk_level in ["Medium", "High"]:
            db_alert = DBAlert(
                transaction_id=db_txn.id,
                title=f"{risk_level} Risk Alert",
                message=explanation,
                risk_level=risk_level,
                status="Pending"
            )
            db.add(db_alert)
            db.commit()

        return {
            "transaction_id": db_txn.id,
            "prediction_id": db_pred.id,
            "ml_prediction": db_pred.ml_prediction,
            "fraud_probability": db_pred.fraud_probability,
            "fraud_probability_percent": db_pred.fraud_probability_percent,
            "rule_score": db_pred.rule_score,
            "rule_risk": db_pred.rule_risk,
            "rules_triggered": db_pred.rules_triggered,
            "final_decision": db_pred.final_decision,
            "risk_level": db_pred.risk_level,
            "agent_explanation": db_pred.agent_explanation,
            "recommended_action": db_pred.recommended_action
        }
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Prediction error: {str(e)}")

@app.get("/transactions")
def get_transactions(db: Session = Depends(get_db)):
    txns = db.query(DBTransaction).order_by(DBTransaction.created_at.desc()).limit(100).all()
    results = []
    for t in txns:
        pred = t.prediction
        if pred:
            results.append({
                "transaction_id": t.id,
                "type": t.type,
                "amount": t.amount,
                "final_decision": pred.final_decision,
                "risk_level": pred.risk_level,
                "fraud_probability_percent": pred.fraud_probability_percent,
                "created_at": t.created_at
            })
    return results

@app.get("/dashboard/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_transactions = db.query(DBTransaction).count()
    legitimate_transactions = db.query(DBPrediction).filter(DBPrediction.risk_level == "Low").count()
    suspicious_transactions = db.query(DBPrediction).filter(DBPrediction.risk_level == "Medium").count()
    high_risk_transactions = db.query(DBPrediction).filter(DBPrediction.risk_level == "High").count()
    
    total_alerts = db.query(DBAlert).count()
    pending_alerts = db.query(DBAlert).filter(DBAlert.status == "Pending").count()
    
    avg_fraud_prob = db.query(func.avg(DBPrediction.fraud_probability_percent)).scalar() or 0.0
    
    return {
        "total_transactions": total_transactions,
        "legitimate_transactions": legitimate_transactions,
        "suspicious_transactions": suspicious_transactions,
        "high_risk_transactions": high_risk_transactions,
        "total_alerts": total_alerts,
        "pending_alerts": pending_alerts,
        "average_fraud_probability": round(avg_fraud_prob, 2)
    }

@app.get("/alerts")
def get_alerts(db: Session = Depends(get_db)):
    alerts = db.query(DBAlert).filter(DBAlert.risk_level.in_(["Medium", "High"])).order_by(DBAlert.created_at.desc()).all()
    return alerts