import hashlib
import random
import os
import requests
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv

load_dotenv()

class EtherscanService:
    # Etherscan API V2 unified endpoint
    V2_API_URL = "https://api.etherscan.io/v2/api"

    CHAIN_EXPLORERS = {
        1: "ethereum",
        56: "bnb_chain",
        137: "polygon",
        8453: "base",
        42161: "arbitrum"
    }

    @staticmethod
    def get_wallet_data(address: str, chain_id: int = 1) -> dict:
        """
        Fetches transaction history and token parameters for an EVM wallet.
        Supports multiple chains (Ethereum, BNB, Polygon, Base, Arbitrum) using Etherscan API V2.
        Falls back to a seed-based mock simulation if API keys are missing or requests fail.
        """
        address_lower = address.lower().strip()
        chain_name = EtherscanService.CHAIN_EXPLORERS.get(chain_id, "ethereum")
        
        api_key = os.getenv("ETHERSCAN_API_KEY")
        demo_mode = os.getenv("DEMO_MODE", "true").lower() == "true"

        # Try live crawl using Etherscan API V2 if key is present and demo mode is disabled
        if api_key and not demo_mode:
            try:
                # 1. Fetch transactions list via V2 multi-chain endpoint
                params = {
                    "chainid": chain_id,
                    "module": "account",
                    "action": "txlist",
                    "address": address_lower,
                    "startblock": 0,
                    "endblock": 99999999,
                    "sort": "desc",
                    "apikey": api_key
                }
                
                response = requests.get(EtherscanService.V2_API_URL, params=params, timeout=10)
                if response.status_code == 200:
                    res_json = response.json()
                    if res_json.get("status") == "1" and isinstance(res_json.get("result"), list):
                        tx_list = res_json["result"]
                        
                        # 2. Fetch balance (simulated or real) via V2
                        bal_params = {
                            "chainid": chain_id,
                            "module": "account",
                            "action": "balance",
                            "address": address_lower,
                            "tag": "latest",
                            "apikey": api_key
                        }
                        bal_response = requests.get(EtherscanService.V2_API_URL, params=bal_params, timeout=10)
                        balance_eth = 0.0
                        if bal_response.status_code == 200:
                            bal_json = bal_response.json()
                            if bal_json.get("status") == "1":
                                balance_eth = float(bal_json["result"]) / 10**18
                        
                        # Parse transactions
                        parsed_txs = []
                        for tx in tx_list[:50]: # Limit to last 50 for performance
                            val_eth = float(tx.get("value", 0)) / 10**18
                            gas_used = float(tx.get("gasUsed", 0))
                            gas_price = float(tx.get("gasPrice", 0))
                            gas_fee_eth = (gas_used * gas_price) / 10**18
                            
                            is_incoming = tx.get("to", "").lower() == address_lower
                            tx_type = "INCOMING" if is_incoming else "OUTGOING"
                            if tx.get("contractAddress"):
                                tx_type = "CONTRACT_CALL"
                                
                            tx_time = datetime.fromtimestamp(int(tx.get("timeStamp", 0)), tz=timezone.utc)
                            
                            parsed_txs.append({
                                "hash": tx.get("hash"),
                                "timestamp": tx_time.isoformat(),
                                "type": tx_type,
                                "value_eth": val_eth,
                                "gas_fee_eth": gas_fee_eth,
                                "interactor": tx.get("from") if is_incoming else tx.get("to"),
                                "contract_name": "Smart Contract" if tx_type == "CONTRACT_CALL" else None,
                                "is_malicious": False, # Will be filled by reputation agent
                                "status": "Success" if tx.get("txreceipt_status") == "1" else "Failed"
                            })
                            
                            print(f"[DATA SOURCE] Successfully fetched REAL data from Etherscan API ({chain_name})")
                            return {
                                "address": address,
                                "chain": chain_name,
                                "chain_id": chain_id,
                                "balance_eth": round(balance_eth, 4),
                                "wallet_age_days": 180, # Etherscan doesn't return genesis date directly easily
                                "is_contract": False,
                                "transactions": parsed_txs,
                                "scan_timestamp": datetime.now(timezone.utc).isoformat()
                            }
            except Exception as e:
                print(f"[DATA SOURCE] REAL Etherscan API failed for {chain_name}: {str(e)}. Falling back to mock data...")
                pass

        print(f"[DATA SOURCE] Using MOCK fallback data for EVM wallet {address}")
        # Fallback Mock Generator (Deterministic by Address Seed)
        seed_hash = hashlib.sha256(address_lower.encode('utf-8')).hexdigest()
        seed_int = int(seed_hash[:8], 16)
        rng = random.Random(seed_int)
        
        wallet_age_days = rng.randint(2, 1200)
        balance_eth = round(rng.uniform(0.005, 450.0) if rng.random() > 0.15 else 0.0, 4)
        is_contract = address_lower.startswith("0x") and len(address_lower) == 42 and rng.random() < 0.1
        
        common_contracts = [
            {"name": "Uniswap V3 Router", "address": "0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45", "is_malicious": False},
            {"name": "Tornado.Cash: Mixer", "address": "0x77777fedddd12181781210101881881881881881", "is_malicious": True},
            {"name": "LooksRare Exchange", "address": "0x59728544B08AB483533076417FcBB2bE12EE0543", "is_malicious": False},
            {"name": "Suspicious Wallet Drainer V2", "address": "0x1337c0de88d1d88dbdf741829bb0849208490a1b", "is_malicious": True},
            {"name": "Metamask Swap Router", "address": "0x881D77b5f5b812f7B074784906d61997d193fE34", "is_malicious": False},
            {"name": "Phishing Contract Pool", "address": "0xbad4c6a99281dbd9282361df9bb024c08e5bc012", "is_malicious": True}
        ]
        
        num_transactions = rng.randint(5, 25)
        transactions = []
        base_time = datetime.now(timezone.utc) - timedelta(days=rng.randint(0, 10))
        
        for i in range(num_transactions):
            tx_time = base_time - timedelta(minutes=rng.randint(30, 2880) * (i + 1))
            tx_hash = "0x" + hashlib.sha256(f"{address_lower}-{i}".encode()).hexdigest()
            tx_type = rng.choice(["INCOMING", "OUTGOING", "CONTRACT_CALL"])
            
            value_eth = 0.0
            gas_fee_eth = round(rng.uniform(0.0005, 0.025), 6)
            interactor = ""
            contract_name = None
            is_malicious_interaction = False
            
            if tx_type == "INCOMING":
                value_eth = round(rng.uniform(0.01, 15.0) if rng.random() > 0.2 else rng.uniform(20.0, 150.0), 4)
                interactor = "0x" + hashlib.sha256(f"sender-{rng.randint(1, 100)}".encode()).hexdigest()[:40]
            elif tx_type == "OUTGOING":
                value_eth = round(rng.uniform(0.01, balance_eth if balance_eth > 0.01 else 1.0), 4)
                interactor = "0x" + hashlib.sha256(f"recipient-{rng.randint(1, 100)}".encode()).hexdigest()[:40]
            else:
                contract = rng.choice(common_contracts)
                interactor = contract["address"]
                contract_name = contract["name"]
                is_malicious_interaction = contract["is_malicious"]
                value_eth = round(rng.uniform(0.0, 2.5), 4)
            
            transactions.append({
                "hash": tx_hash,
                "timestamp": tx_time.isoformat(),
                "type": tx_type,
                "value_eth": value_eth,
                "gas_fee_eth": gas_fee_eth,
                "interactor": interactor,
                "contract_name": contract_name,
                "is_malicious": is_malicious_interaction,
                "status": "Success" if rng.random() > 0.03 else "Failed"
            })
            
        return {
            "address": address,
            "chain": chain_name,
            "chain_id": chain_id,
            "balance_eth": balance_eth,
            "wallet_age_days": wallet_age_days,
            "is_contract": is_contract,
            "transactions": transactions,
            "scan_timestamp": datetime.now(timezone.utc).isoformat()
        }
