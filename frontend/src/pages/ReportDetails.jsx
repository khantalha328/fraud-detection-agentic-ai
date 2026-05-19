import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, ShieldAlert, Binary, Clock, Terminal, 
  Copy, Check, ArrowLeft, Search, AlertTriangle, FileText, Settings
} from 'lucide-react';
import { getScanHistory } from '../services/api';

const ReportDetails = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const urlId = searchParams.get('id');

  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedJSON, setCopiedJSON] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState('summary'); // 'summary' or 'json'

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    if (historyList.length > 0) {
      if (urlId) {
        const report = historyList.find(h => h.id.toString() === urlId);
        if (report) setSelectedReport(report);
        else setSelectedReport(historyList[0]);
      } else {
        setSelectedReport(historyList[0]);
      }
    }
  }, [urlId, historyList]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const data = await getScanHistory();
      setHistoryList(data);
    } catch (error) {
      console.error('Failed to load history in details page:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'Critical': return { text: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/30', glow: 'shadow-red-500/20' };
      case 'High': return { text: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/30', glow: 'shadow-orange-500/20' };
      case 'Medium': return { text: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', glow: 'shadow-yellow-500/20' };
      default: return { text: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', glow: 'shadow-emerald-500/20' };
    }
  };

  const handleCopyJSON = () => {
    if (!selectedReport) return;
    navigator.clipboard.writeText(JSON.stringify(selectedReport, null, 2));
    setCopiedJSON(true);
    setTimeout(() => setCopiedJSON(false), 2000);
  };

  const handleCopyMarkdown = () => {
    if (!selectedReport) return;
    navigator.clipboard.writeText(selectedReport.agent_summary);
    setCopiedMarkdown(true);
    setTimeout(() => setCopiedMarkdown(false), 2000);
  };

  const filteredHistory = historyList.filter(h => 
    h.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
    h.chain.toLowerCase().includes(searchQuery.toLowerCase()) ||
    h.risk_level.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        <p className="text-dark-400 font-medium animate-pulse">Loading security dossiers...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <header className="flex items-center gap-4 border-b border-white/5 pb-6">
        <button 
          onClick={() => navigate('/')}
          className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5 text-dark-300 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.2em]">Forensic Dossier Station</span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Audit Report Details</h1>
        </div>
      </header>

      {historyList.length === 0 ? (
        <div className="glass-card p-12 text-center border border-white/5 max-w-xl mx-auto">
          <FileText className="w-10 h-10 text-dark-500 mx-auto mb-4 animate-pulse" />
          <h3 className="text-lg font-bold text-white mb-2">No Reports Logged</h3>
          <p className="text-xs text-dark-500 leading-relaxed font-medium mb-6">
            Database history is empty. Go to the Address Scanner to scan a wallet address first.
          </p>
          <button 
            onClick={() => navigate('/scan')}
            className="py-2.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-600/20"
          >
            Go to Address Scan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Interactive Sidebar Selector */}
          <div className="space-y-6 lg:col-span-1">
            <div className="glass-card p-5 border border-white/5 space-y-4">
              <h3 className="text-xs font-black text-white uppercase tracking-widest">Select Historical Scans</h3>
              
              {/* Filter search bar */}
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by wallet, network..."
                  className="w-full bg-black/40 border border-white/5 rounded-xl py-2.5 pl-9 pr-4 text-xs font-medium text-white focus:outline-none focus:border-indigo-500 transition-colors"
                />
                <Search className="w-3.5 h-3.5 text-dark-500 absolute left-3.5 top-3.5" />
              </div>

              {/* Sidebar list items */}
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {filteredHistory.map((report) => (
                  <button
                    key={report.id}
                    onClick={() => setSelectedReport(report)}
                    className={`w-full p-4 rounded-xl text-left border transition-all duration-200 flex flex-col gap-2 ${
                      selectedReport && selectedReport.id === report.id
                        ? 'bg-indigo-600/10 border-indigo-500 text-white'
                        : 'bg-white/5 border-white/5 text-dark-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="font-mono text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
                        ID: {report.id}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border ${getRiskColor(report.risk_level).border} ${getRiskColor(report.risk_level).bg}`}>
                        {report.risk_level}
                      </span>
                    </div>

                    <p className="text-xs font-mono break-all font-semibold leading-relaxed">
                      {report.address.length > 22 
                        ? `${report.address.substring(0, 10)}...${report.address.substring(report.address.length - 8)}` 
                        : report.address
                      }
                    </p>

                    <div className="flex items-center gap-2 text-[10px] text-dark-500 mt-1 font-bold">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(report.created_at).toLocaleDateString()}</span>
                      <span className="capitalize">• {report.chain}</span>
                    </div>
                  </button>
                ))}

                {filteredHistory.length === 0 && (
                  <p className="text-xs text-dark-500 italic text-center py-6 font-medium">No matches found.</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Detailed Security Panel */}
          <div className="lg:col-span-2 space-y-6">
            {selectedReport && (
              <div className="space-y-6 animate-in fade-in duration-300">
                
                {/* Visual Assessment Banner */}
                <div className={`glass-card p-6 border relative overflow-hidden ${getRiskColor(selectedReport.risk_level).border} shadow-lg ${getRiskColor(selectedReport.risk_level).glow}`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                    <div className="flex items-center gap-4">
                      <div className={`p-4 rounded-2xl ${getRiskColor(selectedReport.risk_level).bg}`}>
                        {selectedReport.risk_level === 'Low' ? (
                          <ShieldCheck className="w-8 h-8 text-emerald-400" />
                        ) : (
                          <ShieldAlert className="w-8 h-8 text-red-400" />
                        )}
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-dark-400 uppercase tracking-widest">Consensus Audit Verdict</span>
                        <h2 className="text-2xl font-black text-white leading-tight">
                          {selectedReport.risk_level} Threat Profile detected
                        </h2>
                        <p className="text-xs text-dark-500 mt-1 font-mono break-all">
                          {selectedReport.address}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 border-l border-white/5 pl-6 md:min-w-[150px]">
                      <div>
                        <p className="text-[10px] font-bold text-dark-400 uppercase tracking-widest">Risk Score</p>
                        <h3 className="text-3xl font-black text-white">{selectedReport.risk_score}<span className="text-xs text-dark-500 font-medium">/100</span></h3>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sub Tabs Selector */}
                <div className="flex bg-black/40 p-1.5 rounded-2xl border border-white/5 w-fit">
                  <button
                    onClick={() => setActiveSubTab('summary')}
                    className={`py-2 px-4 rounded-xl text-xs font-bold transition-all ${
                      activeSubTab === 'summary' ? 'bg-indigo-600 text-white shadow-lg' : 'text-dark-400 hover:text-white'
                    }`}
                  >
                    Executive Summary
                  </button>
                  <button
                    onClick={() => setActiveSubTab('json')}
                    className={`py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      activeSubTab === 'json' ? 'bg-indigo-600 text-white shadow-lg' : 'text-dark-400 hover:text-white'
                    }`}
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    Forensic JSON Payload
                  </button>
                </div>

                {/* Tab content 1: Markdown Report */}
                {activeSubTab === 'summary' && (
                  <div className="space-y-6">
                    <div className="glass-card p-6 border border-white/5 space-y-4">
                      <div className="flex items-center justify-between border-b border-white/5 pb-4">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                          <FileText className="w-4 h-4 text-indigo-400" />
                          Consolidated Narrative Audit
                        </h3>
                        <button 
                          onClick={handleCopyMarkdown}
                          className="text-xs font-bold text-dark-400 hover:text-white flex items-center gap-1 transition-colors"
                        >
                          {copiedMarkdown ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy Report
                            </>
                          )}
                        </button>
                      </div>

                      <div className="p-5 rounded-2xl bg-black/40 border border-white/5 font-mono text-xs text-dark-300 leading-relaxed overflow-x-auto space-y-4 whitespace-pre-line">
                        {selectedReport.agent_summary}
                      </div>
                    </div>

                    {/* Threat Mitigation Playbook Checklist */}
                    <div className="glass-card p-6 border border-white/5 space-y-4">
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <Settings className="w-4 h-4 text-indigo-400 animate-spin-slow" />
                        Incident Containment Playbook
                      </h3>

                      <div className="space-y-3 text-xs">
                        {selectedReport.risk_level === 'Critical' || selectedReport.risk_level === 'High' ? (
                          <>
                            <div className="flex gap-3 bg-red-500/10 border border-red-500/20 p-3 rounded-xl">
                              <input type="checkbox" defaultChecked className="mt-0.5 shrink-0 rounded border-red-500/30 text-red-500 focus:ring-red-500/20 bg-black/40" />
                              <div className="text-red-300">
                                <strong className="font-bold block mb-1">Block Transaction Processing</strong>
                                Add this public key to the active blocking list inside your application's smart contracts or wallet database.
                              </div>
                            </div>
                            <div className="flex gap-3 bg-white/5 border border-white/5 p-3 rounded-xl">
                              <input type="checkbox" className="mt-0.5 shrink-0 rounded border-white/10 text-indigo-500 focus:ring-indigo-500/20 bg-black/40" />
                              <div className="text-dark-300">
                                <strong className="font-bold block mb-1">Notify Cryptographic Custodians</strong>
                                Alert relevant exchanges and on-chain security agencies regarding this specific wallet's blacklisted mixer interaction.
                              </div>
                            </div>
                          </>
                        ) : selectedReport.risk_level === 'Medium' ? (
                          <>
                            <div className="flex gap-3 bg-yellow-500/10 border border-yellow-500/20 p-3 rounded-xl">
                              <input type="checkbox" defaultChecked className="mt-0.5 shrink-0 rounded border-yellow-500/30 text-yellow-500 focus:ring-yellow-500/20 bg-black/40" />
                              <div className="text-yellow-300">
                                <strong className="font-bold block mb-1">Queue for Manual Inquest</strong>
                                Flag this wallet for an offline, in-depth evaluation of transaction patterns by a tier-2 security analyst.
                              </div>
                            </div>
                            <div className="flex gap-3 bg-white/5 border border-white/5 p-3 rounded-xl">
                              <input type="checkbox" className="mt-0.5 shrink-0 rounded border-white/10 text-indigo-500 focus:ring-indigo-500/20 bg-black/40" />
                              <div className="text-dark-300">
                                <strong className="font-bold block mb-1">Track Account Outflow</strong>
                                Place an active tracking observer on this address to trigger immediate logs if funds are consolidated out.
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 flex gap-2 font-semibold">
                            <ShieldCheck className="w-4.5 h-4.5 shrink-0" />
                            <span>This account operates within standard user behavioral limits. No mitigation actions are necessary.</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab content 2: Raw JSON Payload */}
                {activeSubTab === 'json' && (
                  <div className="glass-card p-6 border border-white/5 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/5 pb-4">
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <Terminal className="w-4 h-4 text-indigo-400" />
                        Developer JSON Payload
                      </h3>
                      <button 
                        onClick={handleCopyJSON}
                        className="text-xs font-bold text-dark-400 hover:text-white flex items-center gap-1 transition-colors"
                      >
                        {copiedJSON ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy JSON
                          </>
                        )}
                      </button>
                    </div>

                    <pre className="p-5 rounded-2xl bg-black/40 border border-white/5 font-mono text-[11px] text-dark-300 leading-relaxed overflow-x-auto max-h-[480px]">
                      {JSON.stringify(selectedReport, null, 2)}
                    </pre>
                  </div>
                )}

              </div>
            )}
          </div>
          
        </div>
      )}
    </div>
  );
};

export default ReportDetails;
