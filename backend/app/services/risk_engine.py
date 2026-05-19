from datetime import datetime

class RiskEngine:
    @staticmethod
    def analyze_wallet(wallet_data: dict) -> dict:
        """
        Runs comprehensive rule-based fraud detection heuristics.
        Audits all 6 specific requested parameters:
          1. High transaction frequency
          2. Rapid incoming then outgoing transfers (liquidity drain)
          3. Newly created or low-age wallet
          4. Interaction with suspicious addresses (mixers, drainers)
          5. Unusually large transfers
          6. Peeling / layering behavior (many small deposits followed by one large withdrawal)
        """
        txs = wallet_data.get("transactions", [])
        wallet_age = wallet_data.get("wallet_age_days", 0)
        chain = wallet_data.get("chain", "ethereum").lower()
        
        is_solana = (chain == "solana")
        balance = float(wallet_data.get("balance_sol", 0.0)) if is_solana else float(wallet_data.get("balance_eth", 0.0))
        
        flags = []
        rule_score = 0
        
        # Sort transactions chronologically to inspect temporal sequences
        sorted_txs = []
        for tx in txs:
            ts_str = tx.get("timestamp")
            try:
                ts = datetime.fromisoformat(ts_str.replace("Z", "+00:00"))
            except Exception:
                ts = datetime.now()
            sorted_txs.append((ts, tx))
        sorted_txs.sort(key=lambda x: x[0])

        # ---------------- Heuristics ----------------
        
        # Heuristic 1: Newly deployed or low-age wallet (Max 15 points)
        if wallet_age < 30:
            flags.append(f"Low-Age Account: wallet deployed only {wallet_age} days ago")
            rule_score += 15
        elif wallet_age < 90:
            rule_score += 5

        # Heuristic 2: High transaction frequency (Max 15 points)
        if len(txs) >= 15:
            flags.append(f"High Frequency: Account has abnormally high velocity of {len(txs)} transactions")
            rule_score += 15
        elif len(txs) >= 8:
            rule_score += 5

        # Heuristic 3: Interaction with suspicious addresses/mixers (Increased score: Max 45 points)
        suspicious_count = 0
        for _, tx in sorted_txs:
            if tx.get("is_malicious", False):
                suspicious_count += 1
                contract = tx.get("contract_name") or tx.get("program_name") or "Unknown Threat Address"
                flags.append(f"Blacklisted Contract Interaction: connected with '{contract}'")
        
        if suspicious_count > 0:
            rule_score += min(suspicious_count * 25, 45)

        # Heuristic 4: Rapid incoming then outgoing transfers (Liquidity Drain) (Increased score: Max 25 points)
        last_incoming_time = None
        rapid_drain_count = 0
        for ts, tx in sorted_txs:
            tx_type = tx.get("type", "").upper()
            if "INCOMING" in tx_type or "TRANSFER_IN" in tx_type:
                last_incoming_time = ts
            elif "OUTGOING" in tx_type or "TRANSFER_OUT" in tx_type:
                if last_incoming_time:
                    delta_sec = (ts - last_incoming_time).total_seconds()
                    if 0 < delta_sec <= 300: # 5 minutes threshold
                        rapid_drain_count += 1
                        
        if rapid_drain_count >= 1:
            flags.append(f"Liquidity Churn Alert: Detected {rapid_drain_count} rapid incoming-then-outgoing transfer loops (Laundering Velocity)")
            rule_score += 25

        # Heuristic 5: Unusually large transfers (Increased score: Max 30 points)
        large_tx_threshold = 300.0 if is_solana else 40.0
        large_tx_count = 0
        for _, tx in sorted_txs:
            val = float(tx.get("value_sol", 0.0)) if is_solana else float(tx.get("value_eth", 0.0))
            if val >= large_tx_threshold:
                large_tx_count += 1
                flags.append(f"Unusually Large Transfer: executed single transaction of size {val:.2f} {chain.upper()}")
                
        if large_tx_count > 0:
            rule_score += min(large_tx_count * 15, 30)

        # Heuristic 6: Layering/Peeling (many small deposits followed by one large withdrawal) (Max 15 points)
        deposits = []
        withdrawals = []
        for _, tx in sorted_txs:
            tx_type = tx.get("type", "").upper()
            val = float(tx.get("value_sol", 0.0)) if is_solana else float(tx.get("value_eth", 0.0))
            if "INCOMING" in tx_type or "TRANSFER_IN" in tx_type:
                deposits.append(val)
            elif "OUTGOING" in tx_type or "TRANSFER_OUT" in tx_type:
                withdrawals.append(val)
                
        # If there are multiple small deposits (< 5 SOL or < 0.5 ETH) followed by a single heavy withdrawal
        small_dep_limit = 5.0 if is_solana else 0.5
        small_deposits_count = sum(1 for d in deposits if d < small_dep_limit)
        
        has_layering = False
        if small_deposits_count >= 4 and len(withdrawals) >= 1:
            max_withdrawal = max(withdrawals)
            avg_deposit = sum(deposits) / len(deposits) if len(deposits) > 0 else 1.0
            if max_withdrawal >= (avg_deposit * 8):
                has_layering = True
                
        if has_layering:
            flags.append("Peeling/Layering Pattern: many small incoming deposits followed by one massive consolidated withdrawal")
            rule_score += 15

        # Heuristic 7: Compound Multiple Suspicious Indicators Booster
        flag_count = len(flags)
        if flag_count >= 3:
            rule_score += 25
        elif flag_count >= 2:
            rule_score += 15

        final_rule_score = min(rule_score, 100)
        
        # Calculate risk rating level based on:
        # - 0 to 30 = Low Risk
        # - 31 to 60 = Medium Risk
        # - 61 to 80 = High Risk
        # - 81 to 100 = Critical Risk
        if final_rule_score >= 81:
            level = "Critical"
        elif final_rule_score >= 61:
            level = "High"
        elif final_rule_score >= 31:
            level = "Medium"
        else:
            level = "Low"

        return {
            "chain": chain,
            "rule_score": final_rule_score,
            "risk_level": level,
            "flags": list(set(flags)),
            "metrics": {
                "total_txs": len(txs),
                "suspicious_interactions": suspicious_count,
                "rapid_drain_count": rapid_drain_count,
                "large_txs": large_tx_count,
                "peeling_detected": has_layering,
                "wallet_age": wallet_age,
                "balance": balance
            }
        }
