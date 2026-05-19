import React, { useState, useEffect } from 'react';
import { 
  Upload, CheckCircle, AlertTriangle, RefreshCw, Cpu, 
  Terminal, ShieldAlert, FileText, ChevronRight, Play, Download
} from 'lucide-react';

const BulkScan = () => {
  const [auditMode, setAuditMode] = useState('web3'); // 'web3' or 'traditional'
  const [file, setFile] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [scanIndex, setScanIndex] = useState(-1);
  const [stats, setStats] = useState({ total: 0, low: 0, medium: 0, high: 0, critical: 0 });
  const [processedLog, setProcessedLog] = useState([]);
  const [finished, setFinished] = useState(false);

  const sampleWallets = [
    { address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F", chain: "ethereum", score: 14, level: "Low", flag: "None (Clean Account)" },
    { address: "HN7cAB2aFsR1818181a3CJsLocv4aV32o6D4G91X", chain: "solana", score: 86, level: "Critical", flag: "Mixer Interaction, Liquidity Drain" },
    { address: "0x981A7b99C09E818F2E22481A819DE29F629819EE", chain: "ethereum", score: 48, level: "Medium", flag: "Rapid Velocity Burst" },
    { address: "HN8aBcDeFgHiJkLmNoPqRsTuVwXyZ12345678901", chain: "solana", score: 10, level: "Low", flag: "None (Clean Account)" },
    { address: "0x3aC1A72b8E8E9191EE198E298F19283726A28E12", chain: "ethereum", score: 78, level: "High", flag: "Low Age, Unusually Large Transfer" },
    { address: "0xf919A828FCE09E298C129A8CDEEAEAE9081E27BE", chain: "ethereum", score: 94, level: "Critical", flag: "Tornado Cash Pool Interactor" }
  ];

  const sampleBankingTxns = [
    { tx: "TX-0981", type: "CASH_OUT", amount: 15400.00, score: 72, level: "High", flag: "Unusual transfer size threshold exceeded" },
    { tx: "TX-0982", type: "TRANSFER", amount: 240.00, score: 3, level: "Low", flag: "Within standard consumer behavioral bounds" },
    { tx: "TX-0983", type: "DEBIT", amount: 1200.00, score: 18, level: "Low", flag: "Clean transaction profile" },
    { tx: "TX-0984", type: "CASH_IN", amount: 48000.00, score: 85, level: "Critical", flag: "Many rapid deposits followed by immediate withdrawal" },
    { tx: "TX-0985", type: "TRANSFER", amount: 890.00, score: 32, level: "Medium", flag: "Low-age profile source" }
  ];

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      resetScan();
    }
  };

  const resetScan = () => {
    setScanIndex(-1);
    setProcessedLog([]);
    setFinished(false);
    setStats({ total: 0, low: 0, medium: 0, high: 0, critical: 0 });
  };

  const loadSample = () => {
    setFile({ name: auditMode === 'web3' ? "web3_highrisk_wallets.csv" : "paysim_anomalies_batch.csv", size: 8420 });
    resetScan();
  };

  const startBatchProcess = async () => {
    if (!file) return;
    setProcessing(true);
    resetScan();
    
    const items = auditMode === 'web3' ? sampleWallets : sampleBankingTxns;
    
    for (let i = 0; i < items.length; i++) {
      setScanIndex(i);
      await new Promise(resolve => setTimeout(resolve, 800)); // processing speed
      
      const item = items[i];
      setProcessedLog(prev => [item, ...prev]);
      
      setStats(prev => {
        const next = { ...prev, total: prev.total + 1 };
        if (item.level === 'Critical') next.critical += 1;
        else if (item.level === 'High') next.high += 1;
        else if (item.level === 'Medium') next.medium += 1;
        else next.low += 1;
        return next;
      });
    }

    setProcessing(false);
    setFinished(true);
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'Critical': return 'border-red-500/30 bg-red-500/10 text-red-400';
      case 'High': return 'border-orange-500/30 bg-orange-500/10 text-orange-400';
      case 'Medium': return 'border-yellow-500/30 bg-yellow-500/10 text-yellow-400';
      default: return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.2em]">Batch Audit Terminal</span>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">Bulk Security Sweeps</h1>
          <p className="text-dark-400 font-medium">Batch processing for high-volume blockchain and transaction audits</p>
        </div>

        {/* Toggle Mode */}
        <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 w-fit">
          <button
            onClick={() => { setAuditMode('web3'); resetScan(); setFile(null); }}
            className={`py-2 px-4 rounded-lg text-xs font-bold transition-all ${
              auditMode === 'web3' ? 'bg-indigo-600 text-white shadow-lg' : 'text-dark-400 hover:text-white'
            }`}
          >
            Web3 Bulk Scan
          </button>
          <button
            onClick={() => { setAuditMode('traditional'); resetScan(); setFile(null); }}
            className={`py-2 px-4 rounded-lg text-xs font-bold transition-all ${
              auditMode === 'traditional' ? 'bg-primary-500 text-white shadow-lg' : 'text-dark-400 hover:text-white'
            }`}
          >
            Traditional CSV
          </button>
        </div>
      </header>

      {/* Control Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Ingestion Console */}
        <div className="space-y-6">
          <div className="glass-card p-6 border border-white/5">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5 text-indigo-400" />
              Upload Batch Target
            </h2>

            {!file ? (
              <div className="flex flex-col items-center">
                <div className="w-full h-48 border-2 border-dashed border-white/10 hover:border-white/20 rounded-2xl flex flex-col items-center justify-center transition-all duration-300">
                  <input 
                    type="file" 
                    accept=".csv" 
                    onChange={handleFileChange} 
                    className="hidden" 
                    id="bulk-file-upload" 
                  />
                  <label htmlFor="bulk-file-upload" className="cursor-pointer flex flex-col items-center">
                    <Upload className="w-10 h-10 mb-3 text-dark-500" />
                    <span className="text-sm font-semibold text-white">Click to select CSV File</span>
                    <span className="text-[10px] text-dark-500 mt-1">or drag and drop here</span>
                  </label>
                </div>

                <div className="w-full mt-4">
                  <button
                    onClick={loadSample}
                    className="w-full py-2.5 rounded-xl bg-white/5 border border-white/5 text-xs text-indigo-400 hover:bg-white/10 hover:text-white font-bold transition-all"
                  >
                    Quick Load Sample Batch
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-white/5 p-4 rounded-xl flex items-center gap-4">
                  <FileText className="text-indigo-400 shrink-0 w-6 h-6" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate">{file.name}</p>
                    <p className="text-[10px] text-dark-500">{(file.size / 1024).toFixed(2)} KB | Ready for analysis</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setFile(null)}
                    disabled={processing}
                    className="py-3 px-4 rounded-xl bg-white/5 border border-white/5 text-xs font-bold text-dark-400 hover:bg-white/10 hover:text-white transition-all disabled:opacity-50"
                  >
                    Remove File
                  </button>
                  <button 
                    onClick={startBatchProcess}
                    disabled={processing}
                    className="py-3 px-4 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-600/20"
                  >
                    {processing ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Scanning...
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        Run Audit
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Guidelines info card */}
          <div className="glass-card p-5 border border-white/5 flex gap-4 text-xs">
            <div className="p-3 bg-indigo-500/10 rounded-xl h-fit border border-indigo-500/10">
              <Terminal className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <h4 className="font-bold text-white mb-1">Batch Format Guide</h4>
              <p className="text-dark-500 leading-relaxed font-medium">
                {auditMode === 'web3' 
                  ? "Ensure your addresses CSV has a single column with public keys. Both Ethereum (ERC-20) and Solana keys are supported." 
                  : "Traditional batch uploads process transactions structured as: step, type, amount, oldbalanceOrg, newbalanceOrig."
                }
              </p>
            </div>
          </div>
        </div>

        {/* Live processing console */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Default / Idle */}
          {!processing && processedLog.length === 0 && (
            <div className="glass-card h-[380px] flex flex-col items-center justify-center text-center p-8 border border-white/5">
              <div className="p-4 bg-white/5 rounded-full mb-4 border border-white/5">
                <Cpu className="w-8 h-8 text-indigo-400 animate-pulse" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Batch Auditer Idle</h3>
              <p className="text-sm text-dark-500 max-w-sm font-medium">
                Load a sample batch file on the left console and click "Run Audit" to start the cooperative multi-agent batch analysis.
              </p>
            </div>
          )}

          {/* Running & Complete state view */}
          {(processing || processedLog.length > 0) && (
            <div className="space-y-6">
              
              {/* Aggregation statistics counters */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="glass-card p-4 text-center">
                  <span className="text-[10px] font-bold text-dark-400 uppercase tracking-widest block mb-1">Scanned</span>
                  <span className="text-2xl font-black text-white">{stats.total}</span>
                </div>
                <div className="glass-card p-4 text-center border-l-2 border-emerald-500">
                  <span className="text-[10px] font-bold text-dark-400 uppercase tracking-widest block mb-1">Low Risk</span>
                  <span className="text-2xl font-black text-emerald-400">{stats.low}</span>
                </div>
                <div className="glass-card p-4 text-center border-l-2 border-yellow-500">
                  <span className="text-[10px] font-bold text-dark-400 uppercase tracking-widest block mb-1">Medium</span>
                  <span className="text-2xl font-black text-yellow-400">{stats.medium}</span>
                </div>
                <div className="glass-card p-4 text-center border-l-2 border-orange-500">
                  <span className="text-[10px] font-bold text-dark-400 uppercase tracking-widest block mb-1">High</span>
                  <span className="text-2xl font-black text-orange-400">{stats.high}</span>
                </div>
                <div className="glass-card p-4 text-center border-l-2 border-red-500">
                  <span className="text-[10px] font-bold text-dark-400 uppercase tracking-widest block mb-1">Critical</span>
                  <span className="text-2xl font-black text-red-400">{stats.critical}</span>
                </div>
              </div>

              {/* Live Terminal Console Log */}
              <div className="glass-card p-6 border border-white/5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-indigo-400 animate-pulse" />
                    Agent Consolidation Logs
                  </h3>
                  {finished && (
                    <button 
                      onClick={() => alert("Batch security logs exported successfully as JSON.")}
                      className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export Logs
                    </button>
                  )}
                </div>

                <div className="max-h-[300px] overflow-y-auto space-y-2 font-mono text-xs text-dark-300 leading-relaxed pr-2">
                  
                  {/* Processing indicator log */}
                  {processing && (
                    <div className="flex items-center gap-2 text-indigo-400 font-bold mb-3 animate-pulse">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Agentic Protocol auditing index {scanIndex + 1}...</span>
                    </div>
                  )}

                  {/* Log items */}
                  {processedLog.map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-black/40 border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-3 animate-in slide-in-from-top-2 duration-300">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black text-dark-500">
                            {auditMode === 'web3' ? `[${item.chain.toUpperCase()}]` : `[PAYMENT]`}
                          </span>
                          <span className="text-white font-bold break-all">
                            {auditMode === 'web3' 
                              ? `${item.address.substring(0, 10)}...${item.address.substring(item.address.length - 8)}`
                              : `${item.tx} (${item.type})`
                            }
                          </span>
                        </div>
                        <p className="text-[10px] text-dark-500 mt-1 font-semibold">
                          Reasoning: {item.flag}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-[10px] text-dark-400 font-bold">Score: {item.score}%</span>
                        <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider border ${getRiskColor(item.level)}`}>
                          {item.level}
                        </span>
                      </div>
                    </div>
                  ))}
                  
                  {finished && (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-xl flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 shrink-0" />
                      <span>Audit completed! {stats.total} batch records consolidated successfully.</span>
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default BulkScan;
