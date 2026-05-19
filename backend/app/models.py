from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base

class DBTransaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    step = Column(Integer)
    type = Column(String, index=True)
    amount = Column(Float)
    oldbalanceOrg = Column(Float)
    newbalanceOrig = Column(Float)
    oldbalanceDest = Column(Float)
    newbalanceDest = Column(Float)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    prediction = relationship("DBPrediction", back_populates="transaction", uselist=False)
    alert = relationship("DBAlert", back_populates="transaction", uselist=False)

class DBPrediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(Integer, ForeignKey("transactions.id"))
    ml_prediction = Column(String)
    fraud_probability = Column(Float)
    fraud_probability_percent = Column(Float)
    rule_score = Column(Float)
    rule_risk = Column(String)
    rules_triggered = Column(JSON)
    final_decision = Column(String)
    risk_level = Column(String)
    agent_explanation = Column(String)
    recommended_action = Column(String)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    transaction = relationship("DBTransaction", back_populates="prediction")

class DBAlert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(Integer, ForeignKey("transactions.id"))
    title = Column(String)
    message = Column(String)
    risk_level = Column(String)
    status = Column(String, default="Pending")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    transaction = relationship("DBTransaction", back_populates="alert")


class DBWalletScan(Base):
    __tablename__ = "wallet_scans"

    id = Column(Integer, primary_key=True, index=True)
    chain = Column(String, index=True)          # 'ethereum' or 'solana'
    address = Column(String, index=True)        # wallet public key address
    risk_score = Column(Integer)                # 0 to 100
    risk_level = Column(String)                 # 'Low', 'Medium', 'High', 'Critical'
    fraud_indicators = Column(JSON)             # list of indicators / alerts
    agent_summary = Column(String)              # narrative summary report from AI orchestrator
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

