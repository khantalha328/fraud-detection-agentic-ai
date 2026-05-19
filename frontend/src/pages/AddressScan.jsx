import React, { useState } from 'react';
import { 
  ShieldAlert, ShieldCheck, Binary, Terminal, Cpu, Search, 
  RefreshCw, AlertTriangle, Copy, Check, Info, ArrowUpRight, ArrowDownLeft,
  ChevronRight
} from 'lucide-react';
import { scanAddress } from '../services/api';

const AddressScan = () => {
  const [chain, setChain] = useState('ethereum');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [copied, setCopied] = useState(false);

  const scanSteps = [
    "Establishing peer connections to RPC node gateway...",
    "Crawling on-chain wallet transactions and ledger events...",
    "Executing Risk Heuristics Engine models...",
    "Coordinating multi-agent AI security consensus..."
  ];

  const handleScan = async (e) => {
    e.preventDefault();
    if (!address.trim()) return;

    setLoading(true);
    setResult(null);
    setErrorMsg(null);
    setScanStep(0);

    // Simulate cybernetic scanning steps for high-fidelity hackathon presentation
    const stepIntervals = [600, 700, 600, 500];
    
    for (let i = 0; i < scanSteps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, stepIntervals[i]));
      setScanStep(i + 1);
    }

    try {
      console.log(`[API CALL] Dispatching transaction audit request to http://127.0.0.1:8000/api/scan/address. Parameters: chain='${chain}', address='${address.trim()}'`);
      const data = await scanAddress(chain, address.trim());
      console.log('[API SUCCESS] Received consolidated multi-agent audit consensus payload:', data);
      setResult(data);
    } catch (error) {
      console.error('[API FAILURE] Threat intelligence consensus sweep failed:', error);
      setErrorMsg(
        'Cybersecurity consensus engine failed to analyze ledger history. Verify the wallet format and check that your local FastAPI server is running on port 8000.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.agent_summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'Critical': return { text: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/30', glow: 'shadow-red-500/20' };
      case 'High': return { text: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/30', glow: 'shadow-orange-500/20' };
      case 'Medium': return { text: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', glow: 'shadow-yellow-500/20' };
      default: return { text: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', glow: 'shadow-emerald-500/20' };
    }
  };

  const fillSampleAddress = (net) => {
    if (net === 'ethereum') {
      setAddress('0x71C7656EC7ab88b098defB751B7401B5f6d8976F');
    } else {
      setAddress('HN7cAB2aFsR1818181a3CJsLocv4aV32o6D4G91X');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.2em]">Web3 Audit Station</span>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">AI Address Auditing</h1>
          <p className="text-dark-400 font-medium">Multi-agent on-chain scanning and threat intelligence</p>
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Form & Controls */}
        <div className="space-y-6">
          <div className="glass-card p-6 border border-white/5 relative overflow-hidden">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Binary className="w-5 h-5 text-indigo-400" />
              Configure Target Address
            </h2>
            
            <form onSubmit={handleScan} className="space-y-5">
              {/* Chain Selection Dropdown */}
              <div>
                <label className="block text-xs font-bold text-dark-400 uppercase tracking-widest mb-2">Blockchain Network</label>
                <div className="relative">
                  <select
                    value={chain}
                    onChange={(e) => { setChain(e.target.value); fillSampleAddress(e.target.value); }}
                    className="w-full bg-black/40 border border-white/5 rounded-xl py-3 px-4 text-sm font-semibold text-white focus:outline-none focus:border-indigo-500 transition-colors appearance-none cursor-pointer"
                  >
                    <option value="ethereum">Ethereum (ERC-20)</option>
                    <option value="solana">Solana (SPL Network)</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-dark-400">
                    <ChevronRight className="w-4 h-4 transform rotate-90" />
                  </div>
                </div>
              </div>

              {/* Address Input */}
              <div>
                <label className="block text-xs font-bold text-dark-400 uppercase tracking-widest mb-2">Wallet Public Key Address</label>
                <div className="relative">
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={chain === 'ethereum' ? "0x..." : "Wallet address..."}
                    className="w-full bg-black/40 border border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm font-mono text-white placeholder-dark-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                  <Search className="w-4 h-4 text-dark-500 absolute left-4 top-3.5" />
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex justify-between items-center text-xs">
                <span className="text-dark-500 font-medium">Demo Wallet:</span>
                <button
                  type="button"
                  onClick={() => fillSampleAddress(chain)}
                  className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 transition-colors"
                >
                  Load Sample Address
                </button>
              </div>

              {/* Scan Trigger / Loading button */}
              <button
                type="submit"
                disabled={loading || !address.trim()}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold py-3.5 px-4 rounded-xl text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/20"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Auditing Ledger...
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4" />
                    Initialize Agentic Audit
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Alert / Error Message Banner */}
          {errorMsg && (
            <div className="glass-card p-5 border border-red-500/30 bg-red-500/5 text-sm flex gap-4 animate-in fade-in duration-300">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5 animate-bounce" />
              <div>
                <h4 className="font-bold text-white mb-1">Security Audit Halted</h4>
                <p className="text-xs text-dark-400 leading-relaxed font-medium">
                  {errorMsg}
                </p>
              </div>
            </div>
          )}

          {/* Info Card */}
          <div className="glass-card p-5 border border-white/5 flex gap-4">
            <div className="p-3 bg-indigo-500/10 rounded-xl h-fit border border-indigo-500/10">
              <Terminal className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white mb-1">Multi-Agent Protocol</h3>
              <p className="text-xs text-dark-400 leading-relaxed font-medium">
                Our protocol evaluates real-time token behaviors. Six cooperative sub-agents analyze patterns, OSINT databases, unverified contract calls, and holding parameters to execute consensus audits.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Scan State / Result Report */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Default / Idle State */}
          {!loading && !result && (
            <div className="glass-card h-[380px] flex flex-col items-center justify-center text-center p-8 border border-white/5">
              <div className="p-4 bg-white/5 rounded-full mb-4 border border-white/5">
                <Cpu className="w-8 h-8 text-indigo-400 animate-pulse" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Awaiting Target Wallet</h3>
              <p className="text-sm text-dark-500 max-w-md font-medium">
                Configure a blockchain network and wallet address on the left panel, and initialize an Agentic AI security sweep.
              </p>
            </div>
          )}

          {/* Cybernetic Scan State */}
          {loading && (
            <div className="glass-card h-[380px] flex flex-col items-center justify-center p-8 border border-indigo-500/20 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-indigo-500 to-transparent animate-pulse" />
              <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-6" />
              
              <h3 className="text-lg font-bold text-white mb-4 tracking-tight">Active Scan In Progress</h3>
              
              {/* Scan Steps Progression */}
              <div className="w-full max-w-sm space-y-3">
                {scanSteps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-xs">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center font-bold text-[8px] ${
                      scanStep > idx
                        ? 'bg-indigo-500 text-white'
                        : scanStep === idx
                        ? 'bg-indigo-500/20 border border-indigo-500 text-indigo-400 animate-pulse'
                        : 'bg-white/5 text-dark-500'
                    }`}>
                      {scanStep > idx ? '✓' : idx + 1}
                    </div>
                    <span className={`font-medium ${
                      scanStep > idx
                        ? 'text-dark-300'
                        : scanStep === idx
                        ? 'text-white font-bold'
                        : 'text-dark-600'
                    }`}>
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Scan Assessment Report Completed */}
          {!loading && result && (
            <div className="space-y-6 animate-in fade-in duration-500">
              
              {/* Core Verdict Overview Card */}
              <div className={`glass-card p-6 border relative overflow-hidden ${getRiskColor(result.risk_level).border} shadow-lg ${getRiskColor(result.risk_level).glow}`}>
                
                <div className={`absolute -right-16 -top-4 w-48 py-2 text-center text-[10px] font-black uppercase tracking-[0.2em] transform rotate-45 text-white ${
                  result.risk_level === 'Critical' ? 'bg-red-500' :
                  result.risk_level === 'High' ? 'bg-orange-500' :
                  result.risk_level === 'Medium' ? 'bg-yellow-500' :
                  'bg-emerald-500'
                }`}>
                  {result.risk_level} Risk
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                  <div className="flex items-center gap-4">
                    <div className={`p-4 rounded-2xl ${getRiskColor(result.risk_level).bg}`}>
                      {result.risk_level === 'Low' ? (
                        <ShieldCheck className="w-8 h-8 text-emerald-400" />
                      ) : (
                        <ShieldAlert className="w-8 h-8 text-red-400" />
                      )}
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-dark-400 uppercase tracking-widest">Consensus Verdict</span>
                      <h2 className="text-2xl font-black text-white leading-tight">
                        {result.risk_level} Risk Level detected
                      </h2>
                      <p className="text-xs text-dark-500 mt-1 font-mono break-all">
                        {result.address}
                      </p>
                    </div>
                  </div>

                  {/* Circular Score display */}
                  <div className="flex items-center gap-4 border-l border-white/5 pl-6 md:min-w-[150px]">
                    <div>
                      <p className="text-[10px] font-bold text-dark-400 uppercase tracking-widest">Risk Score</p>
                      <h3 className="text-3xl font-black text-white">{result.risk_score}<span className="text-xs text-dark-500 font-medium">/100</span></h3>
                    </div>
                  </div>
                </div>
              </div>

              {/* Fraud Indicators List Grid */}
              <div className="glass-card p-6 border border-white/5 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-indigo-400" />
                  Flagged Threat Indicators
                </h3>
                
                {result.fraud_indicators && result.fraud_indicators.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {result.fraud_indicators.map((ind, index) => (
                      <div key={index} className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex gap-3 text-xs">
                        <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                        <span className="font-semibold text-red-300">{ind}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex gap-3 text-xs text-emerald-300">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>No active fraud indicator rules triggered. Wallet behaves within standard retail parameters.</span>
                  </div>
                )}
              </div>

              {/* Specialized Agent Assessments Narrative Tab */}
              <div className="glass-card p-6 border border-white/5 space-y-5">
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">COLLABORATIVE SECURITY REPORT</h3>
                  
                  {/* Copy Report Button */}
                  <button 
                    onClick={handleCopy}
                    className="text-xs font-bold text-dark-400 hover:text-white flex items-center gap-1.5 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Report Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Audit Report
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Markdown Audit Narrative Block */}
                  <div className="p-5 rounded-2xl bg-black/40 border border-white/5 font-mono text-xs text-dark-300 leading-relaxed overflow-x-auto space-y-4 whitespace-pre-line">
                    {result.agent_summary}
                  </div>
                </div>
              </div>

              {/* On-Chain Transaction Table */}
              <div className="glass-card overflow-hidden border border-white/5">
                <div className="p-6 border-b border-white/5">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Terminal className="w-4.5 h-4.5 text-indigo-400" />
                    Audited Ledger Transactions
                  </h3>
                  <p className="text-[11px] text-dark-500 mt-1 font-medium">On-chain transaction streams evaluated by our agents</p>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-white/[0.02] text-dark-500 text-[10px] uppercase tracking-[0.2em] font-black">
                        <th className="py-4 px-6">Transaction Signature / Hash</th>
                        <th className="py-4 px-4">Type</th>
                        <th className="py-4 px-4">Sender (From)</th>
                        <th className="py-4 px-4">Receiver (To)</th>
                        <th className="py-4 px-6 text-right">Amount (Value)</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs">
                      {result.transactions && result.transactions.length > 0 ? (
                        result.transactions.map((tx, idx) => (
                          <tr key={idx} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                            <td className="py-4 px-6 font-mono text-dark-300">
                              {tx.hash ? (
                                <span className="text-indigo-400 bg-indigo-500/5 px-2 py-1 rounded text-[11px] font-bold">
                                  {tx.hash.substring(0, 10)}...{tx.hash.substring(tx.hash.length - 8)}
                                </span>
                              ) : (
                                "N/A"
                              )}
                            </td>
                            <td className="py-4 px-4 font-bold">
                              <span className="flex items-center gap-1.5 text-white uppercase text-[10px] tracking-wider">
                                {tx.type === "incoming" ? (
                                  <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                ) : (
                                  <ArrowUpRight className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                                )}
                                {tx.type}
                              </span>
                            </td>
                            <td className="py-4 px-4 font-mono text-dark-400">
                              {tx.from && tx.from.length > 15 ? (
                                <span title={tx.from}>
                                  {tx.from.substring(0, 8)}...{tx.from.substring(tx.from.length - 6)}
                                </span>
                              ) : (
                                tx.from || "unknown"
                              )}
                            </td>
                            <td className="py-4 px-4 font-mono text-dark-400">
                              {tx.to && tx.to.length > 15 ? (
                                <span title={tx.to}>
                                  {tx.to.substring(0, 8)}...{tx.to.substring(tx.to.length - 6)}
                                </span>
                              ) : (
                                tx.to || "unknown"
                              )}
                            </td>
                            <td className="py-4 px-6 text-right font-black text-white">
                              {tx.value}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="py-8 text-center text-dark-500 italic font-medium">
                            No transaction ledger streams detected.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AddressScan;
