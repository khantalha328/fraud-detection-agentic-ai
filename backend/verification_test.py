import os
import sys

# Reconfigure stdout to use UTF-8 to support terminal printing of rich emojis
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

# Ensure backend root is in PYTHONPATH
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.services.etherscan_service import EtherscanService
from app.services.solana_service import SolanaService
from app.services.chainabuse_service import ChainabuseService
from app.services.dataset_service import DatasetService
from app.services.risk_engine import RiskEngine
from app.agents.orchestrator_agent import OrchestratorAgent

def run_tests():
    print("=== STARTING MULTI-AGENT FRAUD GUARD COMPILATION VERIFICATION ===")
    
    # Test 1: Verify Services Import
    print("\n[Test 1] Verifying Service Module Compilations...")
    print("[OK] EtherscanService:", EtherscanService)
    print("[OK] SolanaService:", SolanaService)
    print("[OK] ChainabuseService:", ChainabuseService)
    print("[OK] DatasetService:", DatasetService)
    print("[OK] RiskEngine:", RiskEngine)
    print("[OK] OrchestratorAgent:", OrchestratorAgent)
    
    # Test 2: Ethereum (EVM) Crawl and Feature Extraction
    print("\n[Test 2] Auditing Ethereum EVM Wallet...")
    test_eth_address = "0x71C7656EC7ab88b098defB751B7401B5f6d8976F"
    wallet_data_eth = EtherscanService.get_wallet_data(test_eth_address, chain_id=1)
    
    print(f"[OK] Crawled EVM Wallet: '{wallet_data_eth['address']}' | Chain: '{wallet_data_eth['chain']}'")
    print(f"[OK] Balance: {wallet_data_eth['balance_eth']} ETH | Transactions count: {len(wallet_data_eth['transactions'])}")
    
    features_eth = DatasetService.extract_features(wallet_data_eth)
    print("[OK] Tabular features extracted successfully:")
    for k, v in features_eth.items():
        print(f"  - {k}: {v}")
        
    # Test 3: Solana SPL Crawl and OSINT
    print("\n[Test 3] Auditing Solana SPL Wallet with OSINT Registry...")
    test_sol_address = "HN7cAB2aFsR1818181a3CJsLocv4aV32o6D4G91X"
    wallet_data_sol = SolanaService.get_wallet_data(test_sol_address)
    
    print(f"[OK] Crawled Solana Wallet: '{wallet_data_sol['address']}'")
    print(f"[OK] Balance: {wallet_data_sol['balance_sol']} SOL | Transactions count: {len(wallet_data_sol['transactions'])}")
    
    reputation = ChainabuseService.check_wallet_address(test_sol_address)
    print(f"[OK] OSINT Check: Reported: {reputation['reported']} | Count: {reputation['report_count']} | Categories: {reputation['categories']}")

    # Test 4: Dynamic Agent Consensus Coordinator Loop
    print("\n[Test 4] Initiating 6-Agent Cooperative Consensus Audit...")
    orchestrator = OrchestratorAgent()
    
    # Running audit on EVM wallet
    print("\n---> RUNNING EVM AUDIT WORKFLOW:")
    audit_eth = orchestrator.run_audit(wallet_data_eth)
    print(f"[OK] Final consensus risk score: {audit_eth['risk_score']}/100")
    print(f"[OK] Consensus verdict: {audit_eth['risk_level']} Risk Level")
    print(f"[OK] Model findings:\n{audit_eth['agent_summary']}")
    
    # Running audit on Solana wallet
    print("\n---> RUNNING SOLANA AUDIT WORKFLOW:")
    audit_sol = orchestrator.run_audit(wallet_data_sol)
    print(f"[OK] Final consensus risk score: {audit_sol['risk_score']}/100")
    print(f"[OK] Consensus verdict: {audit_sol['risk_level']} Risk Level")
    print(f"[OK] Model findings:\n{audit_sol['agent_summary']}")
    
    print("\n=== MULTI-AGENT FRAUD GUARD COMPILATION VERIFICATION SUCCESSFUL ===")

if __name__ == "__main__":
    run_tests()
