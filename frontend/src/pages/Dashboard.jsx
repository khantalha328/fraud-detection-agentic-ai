import React, { useEffect, useState } from 'react';
import { 
  ShieldAlert, CheckCircle, TrendingUp, AlertTriangle, 
  Bell, Percent, Clock, Activity, BarChart3, PieChart,
  Binary, Compass, ShieldAlert as Lock, Cpu, Globe, Search
} from 'lucide-react';
import api, { getScanHistory, getScanStats } from '../services/api';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, PieChart as RePieChart, Pie
} from 'recharts';

const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
  <div className="glass-card p-6 relative overflow-hidden group">
    <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-10 group-hover:opacity-20 transition-opacity ${color}`} />
    <div className="flex justify-between items-start relative z-10">
      <div>
        <p className="stat-label mb-1 opacity-70">{title}</p>
        <h3 className="text-3xl font-bold text-white tracking-tight">{value}</h3>
        {subtitle && <p className="text-[10px] text-dark-500 mt-1 uppercase tracking-widest font-bold">{subtitle}</p>}
      </div>
      <div className={`p-3 rounded-xl ${color} bg-opacity-20 backdrop-blur-sm border border-white/5`}>
        <Icon className={`w-5 h-5 ${color.replace('bg-', 'text-')}`} />
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('traditional'); // 'traditional' or 'web3'
  const [loading, setLoading] = useState(true);
  
  // Traditional Stats state
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  
  // Web3 Stats state
  const [web3Stats, setWeb3Stats] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      api.get('/dashboard/stats').then(res => res.data),
      api.get('/transactions').then(res => res.data),
      getScanStats().catch(() => ({ total_scans: 0, low_risk: 0, medium_risk: 0, high_risk: 0, critical_risk: 0 })),
      getScanHistory().catch(() => [])
    ])
    .then(([statsData, txnsData, w3Stats, w3History]) => {
      setStats(statsData);
      setTransactions(txnsData);
      setWeb3Stats(w3Stats);
      setScanHistory(w3History);
      setLoading(false);
    })
    .catch(err => {
      console.error('Error fetching dashboard data:', err);
      setLoading(false);
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
        <p className="text-dark-400 font-medium animate-pulse">Synchronizing Multi-Agent Command...</p>
      </div>
    );
  }

  // Traditional Banking Chart distribution data
  const distributionData = stats ? [
    { name: 'Legitimate', value: stats.legitimate_transactions, color: '#10b981' },
    { name: 'Suspicious', value: stats.suspicious_transactions, color: '#f59e0b' },
    { name: 'High Risk', value: stats.high_risk_transactions, color: '#ef4444' },
  ] : [];

  const trendData = [
    { time: '09:00', volume: 45, fraud: 2 },
    { time: '12:00', volume: 82, fraud: 5 },
    { time: '15:00', volume: 61, fraud: 3 },
    { time: '18:00', volume: 95, fraud: 8 },
    { time: '21:00', volume: 53, fraud: 1 },
  ];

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
      
      {/* Top Banner Navigation Dashboard tabs */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-legit rounded-full animate-pulse" />
            <span className="text-[10px] font-bold text-legit uppercase tracking-[0.2em]">Security Engine status: Active</span>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">Security Command</h1>
          <p className="text-dark-400 font-medium">Unified AI fraud detection dashboard</p>
        </div>
        
        {/* Toggle between Traditional Bank & Web3 Security */}
        <div className="flex bg-black/40 p-1.5 rounded-2xl border border-white/5 w-fit">
          <button
            onClick={() => setActiveTab('traditional')}
            className={`py-2.5 px-5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'traditional'
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20'
                : 'text-dark-400 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Traditional Bank Security
          </button>
          <button
            onClick={() => setActiveTab('web3')}
            className={`py-2.5 px-5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'web3'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-dark-400 hover:text-white'
            }`}
          >
            <Binary className="w-3.5 h-3.5" />
            Web3 Blockchain Security
          </button>
        </div>
      </header>

      {/* ==================== TAB 1: TRADITIONAL BANKING SECURITY ==================== */}
      {activeTab === 'traditional' && (
        <>
          {/* Stat Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
              <StatCard title="Total Volume" value={stats.total_transactions} icon={Activity} color="bg-primary-500" subtitle="Transactions" />
              <StatCard title="Healthy" value={stats.legitimate_transactions} icon={CheckCircle} color="bg-legit" subtitle="Clean records" />
              <StatCard title="Anomalies" value={stats.suspicious_transactions} icon={AlertTriangle} color="bg-yellow-500" subtitle="Pending review" />
              <StatCard title="Threats" value={stats.high_risk_transactions} icon={ShieldAlert} color="bg-fraud" subtitle="Critical risk" />
              <StatCard title="Alerts" value={stats.total_alerts} icon={Bell} color="bg-indigo-500" subtitle="Total incidents" />
              <StatCard title="Risk Index" value={`${stats.average_fraud_probability}%`} icon={Percent} color="bg-fraud" subtitle="Avg Probability" />
            </div>
          )}

          {/* Charts Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 glass-card p-8">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-500/10 rounded-lg">
                    <BarChart3 className="w-5 h-5 text-primary-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">Transaction Velocity</h2>
                    <p className="text-xs text-dark-500 font-medium">Traffic patterns over time</p>
                  </div>
                </div>
              </div>
              <div className="h-[300px] min-h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                    <XAxis dataKey="time" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '12px' }}
                      itemStyle={{ fontSize: '12px' }}
                    />
                    <Area type="monotone" dataKey="volume" stroke="#0ea5e9" strokeWidth={3} fillOpacity={1} fill="url(#colorVolume)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-card p-8">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-primary-500/10 rounded-lg">
                  <PieChart className="w-5 h-5 text-primary-400" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Risk Distribution</h2>
                  <p className="text-xs text-dark-500 font-medium">Composition of all traffic</p>
                </div>
              </div>
              <div className="flex items-center justify-center h-[240px] min-h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={distributionData}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={8}
                      dataKey="value"
                    >
                      {distributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip 
                       contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '12px' }}
                    />
                  </RePieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-1 gap-2 mt-4">
                {distributionData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between p-2 rounded-lg bg-white/5">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-xs font-bold text-dark-300">{item.name}</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-white">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Live Transaction Ledger */}
          <div className="glass-card overflow-hidden">
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary-500/10 rounded-lg">
                  <Clock className="w-5 h-5 text-primary-400" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Live Intelligence Stream</h2>
                  <p className="text-xs text-dark-500 font-medium">Real-time processing log</p>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/[0.02] text-dark-500 text-[10px] uppercase tracking-[0.2em] font-black">
                    <th className="py-4 px-8">Identifier</th>
                    <th className="py-4 px-4">Transaction Type</th>
                    <th className="py-4 px-4">Monetary Value</th>
                    <th className="py-4 px-4">Assessment</th>
                    <th className="py-4 px-4">Threat Score</th>
                    <th className="py-4 px-8 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {transactions.length === 0 && (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-dark-500 font-medium italic">
                        Waiting for network traffic...
                      </td>
                    </tr>
                  )}
                  {transactions.map((txn) => (
                    <tr key={txn.transaction_id} className="group border-b border-white/5 hover:bg-white/[0.03] transition-all">
                      <td className="py-5 px-8">
                        <span className="font-mono text-xs font-bold text-primary-500 bg-primary-500/10 px-2 py-1 rounded">
                          TXN-{txn.transaction_id.toString().padStart(4, '0')}
                        </span>
                      </td>
                      <td className="py-5 px-4">
                        <div className="flex items-center gap-2 text-white font-bold">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary-400" />
                          {txn.type}
                        </div>
                      </td>
                      <td className="py-5 px-4">
                        <span className="text-white font-black">${txn.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                      </td>
                      <td className="py-5 px-4">
                        <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border ${
                          txn.risk_level === 'High' ? 'border-fraud/30 bg-fraud/10 text-fraud' :
                          txn.risk_level === 'Medium' ? 'border-yellow-500/30 bg-yellow-500/10 text-yellow-500' :
                          'border-legit/30 bg-legit/10 text-legit'
                        }`}>
                          {txn.risk_level} Risk
                        </span>
                      </td>
                      <td className="py-5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-1 bg-white/5 rounded-full max-w-[60px] overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${txn.fraud_probability_percent > 50 ? 'bg-fraud' : 'bg-primary-500'}`}
                              style={{ width: `${txn.fraud_probability_percent}%` }}
                            />
                          </div>
                          <span className={`font-mono text-xs font-bold ${txn.fraud_probability_percent > 50 ? 'text-fraud' : 'text-dark-400'}`}>
                            {txn.fraud_probability_percent}%
                          </span>
                        </div>
                      </td>
                      <td className="py-5 px-8 text-right text-dark-500 text-xs font-medium">
                        {new Date(txn.created_at).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ==================== TAB 2: WEB3 BLOCKCHAIN SECURITY ==================== */}
      {activeTab === 'web3' && (
        <>
          {/* Web3 aggregate stat cards */}
          {web3Stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
              <StatCard title="Total Address Scans" value={web3Stats.total_scans} icon={Binary} color="bg-indigo-500" subtitle="Blockchain audits" />
              <StatCard title="Clear (Low)" value={web3Stats.low_risk} icon={CheckCircle} color="bg-emerald-500" subtitle="Secure accounts" />
              <StatCard title="Caution (Medium)" value={web3Stats.medium_risk} icon={AlertTriangle} color="bg-yellow-500" subtitle="Alerts generated" />
              <StatCard title="Danger (High)" value={web3Stats.high_risk} icon={ShieldAlert} color="bg-orange-500" subtitle="Suspected threats" />
              <StatCard title="Exploits (Critical)" value={web3Stats.critical_risk} icon={Lock} color="bg-red-500" subtitle="Malicious mix/drain" />
            </div>
          )}

          {/* Web3 Scan History Table */}
          <div className="glass-card overflow-hidden">
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-500/10 rounded-lg">
                  <Compass className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Blockchain Audit Streams</h2>
                  <p className="text-xs text-dark-500 font-medium">Logged consensus audit reports</p>
                </div>
              </div>
              
              <a 
                href="/scan" 
                className="py-2 px-4 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/20 text-xs font-bold text-indigo-400 transition-colors uppercase tracking-widest flex items-center gap-1.5"
              >
                <Search className="w-3.5 h-3.5" />
                New Address Scan
              </a>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/[0.02] text-dark-500 text-[10px] uppercase tracking-[0.2em] font-black">
                    <th className="py-4 px-8">Audit ID</th>
                    <th className="py-4 px-4">Blockchain Ledger</th>
                    <th className="py-4 px-4">Wallet Address Public Key</th>
                    <th className="py-4 px-4">Threat assessment</th>
                    <th className="py-4 px-4">Consensus Risk Index</th>
                    <th className="py-4 px-8 text-right">Audit Timestamp</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {scanHistory.length === 0 && (
                    <tr>
                      <td colSpan="6" className="py-16 text-center text-dark-500 font-medium italic">
                        <div className="flex flex-col items-center justify-center space-y-2">
                          <Cpu className="w-6 h-6 text-indigo-500/50 animate-pulse" />
                          <span>No blockchain wallet address scans detected in database history.</span>
                        </div>
                      </td>
                    </tr>
                  )}
                  {scanHistory.map((scan) => (
                    <tr key={scan.id} className="group border-b border-white/5 hover:bg-white/[0.03] transition-all">
                      <td className="py-5 px-8">
                        <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded">
                          WSC-{scan.id.toString().padStart(4, '0')}
                        </span>
                      </td>
                      <td className="py-5 px-4">
                        <div className="flex items-center gap-2 text-white font-bold">
                          <span className={`w-2 h-2 rounded-full ${scan.chain === 'ethereum' ? 'bg-blue-500' : 'bg-purple-500'}`} />
                          <span className="capitalize">{scan.chain}</span>
                        </div>
                      </td>
                      <td className="py-5 px-4">
                        <span className="text-dark-300 font-mono text-xs break-all">
                          {scan.address.length > 20 
                            ? `${scan.address.substring(0, 10)}...${scan.address.substring(scan.address.length - 8)}` 
                            : scan.address
                          }
                        </span>
                      </td>
                      <td className="py-5 px-4">
                        <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border ${getRiskColor(scan.risk_level)}`}>
                          {scan.risk_level} Risk
                        </span>
                      </td>
                      <td className="py-5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-1 bg-white/5 rounded-full max-w-[60px] overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${
                                scan.risk_score >= 80 ? 'bg-red-500' :
                                scan.risk_score >= 50 ? 'bg-orange-500' :
                                scan.risk_score >= 25 ? 'bg-yellow-500' :
                                'bg-emerald-500'
                              }`}
                              style={{ width: `${scan.risk_score}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs font-bold text-white">
                            {scan.risk_score}%
                          </span>
                        </div>
                      </td>
                      <td className="py-5 px-8 text-right text-dark-500 text-xs font-medium">
                        {new Date(scan.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

    </div>
  );
};

export default Dashboard;



