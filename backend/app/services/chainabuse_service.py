import os
import requests
import hashlib
import random
from dotenv import load_dotenv

load_dotenv()

class ChainabuseService:
    @staticmethod
    def check_wallet_address(address: str) -> dict:
        """
        Queries the Chainabuse TRM scam registry for reports matching the wallet address.
        Uses Basic Authentication with CHAINABUSE_API_KEY.
        Falls back to a deterministic seed-based mock response if credentials are missing, demo mode is active, or requests fail.
        """
        address_clean = address.strip()
        api_key = os.getenv("CHAINABUSE_API_KEY")
        demo_mode = os.getenv("DEMO_MODE", "true").lower() == "true"

        if api_key and not demo_mode:
            try:
                url = "https://api.chainabuse.com/v1/reports"
                params = {"address": address_clean}
                
                # Chainabuse API utilizes basic authentication (apikey as username, empty password)
                response = requests.get(url, params=params, auth=(api_key, ""), timeout=8)
                if response.status_code == 200:
                    res_json = response.json()
                    
                    reports = []
                    if isinstance(res_json, list):
                        reports = res_json
                    elif isinstance(res_json, dict) and "data" in res_json:
                        reports = res_json["data"]
                        
                    report_count = len(reports)
                    categories = list(set([r.get("category", "scam") for r in reports if r.get("category")]))
                    
                    return {
                        "reported": report_count > 0,
                        "report_count": report_count,
                        "categories": categories,
                        "source": "chainabuse_live"
                    }
            except Exception:
                # Silently ignore errors and continue to mock fallback for robustness
                pass

        # Seeded deterministic mock reputation check
        seed_hash = hashlib.sha256(address_clean.lower().encode('utf-8')).hexdigest()
        seed_int = int(seed_hash[:8], 16)
        rng = random.Random(seed_int)

        # Trigger simulated fraud flag if seed matches suspicious patterns or known demo addresses
        is_suspicious_seed = (
            rng.random() > 0.78 or 
            address_clean == 'HN7cAB2aFsR1818181a3CJsLocv4aV32o6D4G91X' or 
            address_clean == '0xf919A828FCE09E298C129A8CDEEAEAE9081E27BE'
        )
        
        if is_suspicious_seed:
            report_count = rng.randint(2, 8)
            categories = rng.sample(
                ["phishing", "scam", "mixer_churn", "drainer_interaction", "malicious_contract"],
                k=rng.randint(1, 3)
            )
            return {
                "reported": True,
                "report_count": report_count,
                "categories": categories,
                "source": "chainabuse_mock"
            }
        else:
            return {
                "reported": False,
                "report_count": 0,
                "categories": [],
                "source": "chainabuse_mock"
            }
