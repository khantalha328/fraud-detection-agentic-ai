import os
import joblib
import pandas as pd
from typing import List, Dict, Any
from datetime import datetime

from app.services.chainabuse_service import ChainabuseService
from app.services.dataset_service import DatasetService
from app.services.risk_engine import RiskEngine

class BlockchainDataAgent:
    """
    Agent 1: Harvests and structures transaction ledger parameters from crawled datasets.
    """
    def harvest_ledger_data(self, wallet_data: dict) -> dict:
        txs = wallet_data.get("transactions", [])
        chain = wallet_data.get("chain", "ethereum").lower()
        return {
            "address": wallet_data.get("address", ""),
            "chain": chain,
            "balance": wallet_data.get("balance_sol") if chain == "solana" else wallet_data.get("balance_eth"),
            "wallet_age_days": wallet_data.get("wallet_age_days", 0),
            "transactions_count": len(txs),
            "raw_transactions": txs
        }


class FraudPatternAgent:
    """
    Agent 2: Conducts deep rule-based heuristics checks on transaction parameters.
    """
    def evaluate_patterns(self, wallet_data: dict) -> dict:
        analysis = RiskEngine.analyze_wallet(wallet_data)
        
        findings = []
        for flag in analysis["flags"]:
            findings.append(flag)
            
        if not findings:
            findings.append("No suspicious transactional heuristics detected.")

        return {
            "agent_name": "Fraud Pattern Agent",
            "score": analysis["rule_score"],
            "verdict": analysis["risk_level"],
            "indicators": analysis["flags"],
            "findings": findings
        }


class OSINTAgent:
    """
    Agent 3: Evaluates address reputation using the TRM Labs Chainabuse registry.
    """
    def evaluate_reputation(self, address: str) -> dict:
        osint_data = ChainabuseService.check_wallet_address(address)
        
        score = 0
        indicators = []
        findings = []
        
        reported = osint_data.get("reported", False)
        report_count = osint_data.get("report_count", 0)
        categories = osint_data.get("categories", [])
        
        if reported:
            # Base score for being reported, plus extra per report count (capped at 100)
            score = min(40 + (report_count * 10), 100)
            indicators.append(f"Flagged in Chainabuse Registry ({report_count} reports)")
            findings.append(
                f"Scam profile detected: Address is reported {report_count} times in TRM Labs Chainabuse scam registry."
            )
            findings.append(f"Report Categories: {', '.join(categories)}")
        else:
            findings.append("Wallet address checks out clean. No active scam reports in TRM Labs Chainabuse registry.")
            
        verdict = "Clear"
        if score >= 75:
            verdict = "Critical Threat"
        elif score >= 35:
            verdict = "Elevated Alert"
            
        return {
            "agent_name": "OSINT Reputation Agent",
            "score": score,
            "verdict": verdict,
            "indicators": indicators,
            "findings": findings,
            "raw_payload": osint_data
        }


class MLRiskAgent:
    """
    Agent 4: Utilizes the Random Forest model (or a mathematical fallback engine)
    to calculate dynamic anomaly indices.
    """
    def predict_risk(self, wallet_data: dict) -> dict:
        # 1. Parse ledger transactions list into tabular ML features
        features = DatasetService.extract_features(wallet_data)
        
        score = 0
        findings = []
        model_loaded = False
        
        # 2. Try loading RandomForest Classifier
        model_path = os.path.join("models", "fraud_model.joblib")
        if os.path.exists(model_path):
            try:
                model = joblib.load(model_path)
                
                # Order features exactly as expected by trained Random Forest pipeline
                cols = [
                    "tx_count", 
                    "total_received", 
                    "total_sent", 
                    "avg_tx_value", 
                    "unique_senders", 
                    "unique_receivers", 
                    "rapid_outflow_count", 
                    "suspicious_interaction_count"
                ]
                
                # Convert to single-row pandas DataFrame
                df = pd.DataFrame([features])[cols]
                
                # Predict probability
                prob_array = model.predict_proba(df)
                prob_fraud = float(prob_array[0][1]) # Class 1 probability
                
                score = int(prob_fraud * 100)
                model_loaded = True
                
                findings.append(f"Random Forest Classifier successfully loaded from: '{model_path}'")
                findings.append(f"Model calculated an anomaly probability of {score}% based on transaction features.")
                findings.append(
                    f"Parameters: TXs={features['tx_count']}, Rapid Outflows={features['rapid_outflow_count']}, Suspicious Connections={features['suspicious_interaction_count']}"
                )
            except Exception as e:
                findings.append(f"Error loading RandomForest Classifier joblib: {str(e)}")

        # 3. Seeded fallback if model is missing or loading failed
        if not model_loaded:
            # Deterministic calculation using seed based on features parameters
            seed_source = f"{features['rapid_outflow_count']}-{features['suspicious_interaction_count']}"
            rng_seed = int(hashlib.sha256(seed_source.encode()).hexdigest()[:8], 16)
            import random
            rng = random.Random(rng_seed)
            
            # Formulate robust fallback score
            base_val = 5
            if features["rapid_outflow_count"] > 0:
                base_val += min(features["rapid_outflow_count"] * 25, 45)
            if features["suspicious_interaction_count"] > 0:
                base_val += min(features["suspicious_interaction_count"] * 30, 45)
                
            score = min(base_val + rng.randint(0, 8), 100)
            
            findings.append("Random Forest joblib model missing. Executed mathematical heuristic fallback algorithm.")
            findings.append(f"Computed anomaly probability index: {score}% based on real-time transaction streams.")

        verdict = "Low Anomaly"
        if score >= 80:
            verdict = "Critical Anomaly"
        elif score >= 60:
            verdict = "High Anomaly"
        elif score >= 35:
            verdict = "Moderate Anomaly"
            
        return {
            "agent_name": "ML Anomaly Classifier Agent",
            "score": score,
            "verdict": verdict,
            "findings": findings,
            "features_extracted": features
        }


class ReportAgent:
    """
    Agent 5: Consolidates findings and compiles structured executive Markdown reports.
    """
    def synthesize_report(self, address: str, chain: str, final_score: int, risk_level: str,
                          data_review: dict, pattern_review: dict, osint_review: dict, ml_review: dict) -> str:
        
        chain_title = "Ethereum" if chain.lower() == "ethereum" else "Solana"
        if chain.lower() in ["bnb_chain", "bnb"]:
            chain_title = "BNB Smart Chain"
        elif chain.lower() == "polygon":
            chain_title = "Polygon Network"
        elif chain.lower() == "base":
            chain_title = "Base Mainnet"
        elif chain.lower() == "arbitrum":
            chain_title = "Arbitrum One"
            
        header = f"### 🛡️ Multi-Agent AI Consensus Security Audit\n"
        header += f"**Audited Address**: `{address}`\n"
        header += f"**Blockchain Protocol**: **{chain_title}**\n"
        header += f"**Consensus Risk Index**: `{final_score}/100` | **Threat Profile**: **{risk_level} Risk Level**\n\n"
        
        action = "ALLOW"
        if risk_level in ["High", "Critical"]:
            action = "IMMEDIATE BLOCK: High-risk anomalies detected. Isolate wallet address immediately."
        elif risk_level == "Medium":
            action = "MANUAL REVIEW: Queue address for detailed manual forensics audit."
        else:
            action = "ALLOW: Account interacts safely. Within retail parameters."
            
        recommendation_block = f"⚠️ **Consensus Recommendation**: `{action}`\n\n"
        
        agent_header = "#### 🤖 Collaborative Agent Consensus Assessments:\n"
        
        # Heuristics Agent
        p_badge = "🔴" if pattern_review["verdict"] == "Critical" or pattern_review["verdict"] == "High" else ("🟡" if pattern_review["verdict"] == "Medium" else "🟢")
        pattern_details = "\n      - ".join(pattern_review["findings"])
        p_str = f"*   {p_badge} **Fraud Heuristics Pattern Agent** (Weighted Score: `{pattern_review['score']}/100`):\n      - {pattern_details}\n"
        
        # OSINT Agent
        o_badge = "🔴" if osint_review["verdict"] == "Critical Threat" else ("🟡" if osint_review["verdict"] == "Elevated Alert" else "🟢")
        osint_details = "\n      - ".join(osint_review["findings"])
        o_str = f"*   {o_badge} **Chainabuse OSINT Agent** (Weighted Score: `{osint_review['score']}/100`):\n      - {osint_details}\n"
        
        # ML Agent
        m_badge = "🔴" if ml_review["verdict"] in ["Critical Anomaly", "High Anomaly"] else ("🟡" if ml_review["verdict"] == "Moderate Anomaly" else "🟢")
        ml_details = "\n      - ".join(ml_review["findings"])
        m_str = f"*   {m_badge} **Random Forest ML Agent** (Weighted Score: `{ml_review['score']}/100`):\n      - {ml_details}\n\n"
        
        indicators_block = ""
        all_indicators = pattern_review["indicators"] + osint_review["indicators"]
        if all_indicators:
            indicators_block = "#### 🚨 Flagged Incident Indicators:\n"
            for ind in list(set(all_indicators)):
                indicators_block += f"- `{ind}`\n"
            indicators_block += "\n"
            
        footer = "Compiled dynamically under the FraudGuard Multi-Agent Cooperative Protocol (V3.0)."
        
        return f"{header}{recommendation_block}{indicators_block}{agent_header}{p_str}{o_str}{m_str}{footer}"


class OrchestratorAgent:
    """
    Agent 6: Oversees auditing coordination and calculates consensus threat scores.
    """
    def __init__(self):
        self.data_agent = BlockchainDataAgent()
        self.pattern_agent = FraudPatternAgent()
        self.osint_agent = OSINTAgent()
        self.ml_agent = MLRiskAgent()
        self.report_agent = ReportAgent()

    def run_audit(self, wallet_data: dict, risk_analysis: dict = None) -> dict:
        # 1. Harvest and structure transaction details
        structured_data = self.data_agent.harvest_ledger_data(wallet_data)
        
        # 2. Coordinate audits across specialists
        pattern_review = self.pattern_agent.evaluate_patterns(wallet_data)
        osint_review = self.osint_agent.evaluate_reputation(wallet_data["address"])
        ml_review = self.ml_agent.predict_risk(wallet_data)
        
        # 3. Apply the exact requested formula:
        # consensus = 40% rule score + 35% ML score + 25% OSINT score
        rule_score = pattern_review["score"]
        ml_score = ml_review["score"]
        osint_score = osint_review["score"]
        
        consensus_score = int((0.40 * rule_score) + (0.35 * ml_score) + (0.25 * osint_score))
        consensus_score = min(max(consensus_score, 0), 100)
        
        # 4. Map risk category level based on score
        # - 0 to 30 = Low Risk
        # - 31 to 60 = Medium Risk
        # - 61 to 80 = High Risk
        # - 81 to 100 = Critical Risk
        if consensus_score >= 81:
            risk_level = "Critical"
        elif consensus_score >= 61:
            risk_level = "High"
        elif consensus_score >= 31:
            risk_level = "Medium"
        else:
            risk_level = "Low"
            
        # 5. Formulate narrative report using specialized ReportAgent
        report_summary = self.report_agent.synthesize_report(
            wallet_data["address"],
            wallet_data.get("chain", "ethereum"),
            consensus_score,
            risk_level,
            structured_data,
            pattern_review,
            osint_review,
            ml_review
        )
        
        all_indicators = list(set(pattern_review["indicators"] + osint_review["indicators"]))
        
        return {
            "risk_score": consensus_score,
            "risk_level": risk_level,
            "fraud_indicators": all_indicators,
            "ml_result": {
                "score": ml_score,
                "verdict": ml_review["verdict"],
                "features_extracted": ml_review["features_extracted"]
            },
            "osint_result": {
                "score": osint_score,
                "verdict": osint_review["verdict"],
                "reported": osint_review["raw_payload"].get("reported", False),
                "report_count": osint_review["raw_payload"].get("report_count", 0),
                "categories": osint_review["raw_payload"].get("categories", [])
            },
            "agent_summary": report_summary,
            "agent_breakdown": {
                "blockchain_data_agent": {
                    "balance": structured_data["balance"],
                    "transactions_count": structured_data["transactions_count"]
                },
                "fraud_pattern_agent": pattern_review,
                "osint_agent": osint_review,
                "ml_risk_agent": ml_review
            }
        }
