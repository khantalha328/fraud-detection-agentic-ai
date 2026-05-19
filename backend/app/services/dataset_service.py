import hashlib
from datetime import datetime

class DatasetService:
    @staticmethod
    def extract_features(wallet_data: dict) -> dict:
        """
        Parses a wallet's crawled transactions list to generate structured tabular features for ML inference and training.
        Features extracted:
          - tx_count: total transactions
          - total_received: sum of incoming transaction values
          - total_sent: sum of outgoing transaction values
          - avg_tx_value: average transaction value
          - unique_senders: count of unique sender addresses
          - unique_receivers: count of unique recipient addresses
          - rapid_outflow_count: count of rapid outgoing transfers executing shortly after an inflow
          - suspicious_interaction_count: count of interactions with flagged contracts or mixers
        """
        transactions = wallet_data.get("transactions", [])
        chain = wallet_data.get("chain", "ethereum").lower()
        
        tx_count = len(transactions)
        total_received = 0.0
        total_sent = 0.0
        sum_values = 0.0
        
        senders = set()
        receivers = set()
        suspicious_interaction_count = 0
        
        # Sort transactions chronologically to calculate velocities
        sorted_txs = []
        for tx in transactions:
            ts_str = tx.get("timestamp")
            try:
                ts = datetime.fromisoformat(ts_str.replace("Z", "+00:00"))
            except Exception:
                ts = datetime.now()
            sorted_txs.append((ts, tx))
            
        sorted_txs.sort(key=lambda x: x[0])
        
        rapid_outflow_count = 0
        last_incoming_time = None
        
        for ts, tx in sorted_txs:
            tx_type = tx.get("type", "").upper()
            is_malicious = tx.get("is_malicious", False)
            interactor = tx.get("interactor", "")
            
            # Value keys vary slightly based on chain
            value = 0.0
            if chain == "solana":
                value = float(tx.get("value_sol", 0.0))
            else:
                value = float(tx.get("value_eth", 0.0))
                
            sum_values += value
            
            if is_malicious:
                suspicious_interaction_count += 1
                
            # Rule based mixer check
            if tx.get("contract_name") == "Tornado.Cash: Mixer" or tx.get("program_name") == "Solana SOL Mixer (High Risk)":
                suspicious_interaction_count += 1
                
            if "INCOMING" in tx_type or "TRANSFER_IN" in tx_type:
                total_received += value
                if interactor:
                    senders.add(interactor)
                last_incoming_time = ts
                
            elif "OUTGOING" in tx_type or "TRANSFER_OUT" in tx_type:
                total_sent += value
                if interactor:
                    receivers.add(interactor)
                
                # Check for rapid liquidity drain (outflow within 5 minutes of an inflow)
                if last_incoming_time:
                    delta = (ts - last_incoming_time).total_seconds()
                    if 0 < delta <= 300: # 5 minutes threshold
                        rapid_outflow_count += 1
                        
            else: # CONTRACT_CALL / PROGRAM_EXECUTION
                if interactor:
                    receivers.add(interactor)
                    
        avg_tx_value = sum_values / tx_count if tx_count > 0 else 0.0
        
        return {
            "tx_count": tx_count,
            "total_received": round(total_received, 4),
            "total_sent": round(total_sent, 4),
            "avg_tx_value": round(avg_tx_value, 4),
            "unique_senders": len(senders),
            "unique_receivers": len(receivers),
            "rapid_outflow_count": rapid_outflow_count,
            "suspicious_interaction_count": suspicious_interaction_count
        }
