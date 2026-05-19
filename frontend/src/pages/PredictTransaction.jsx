import React, { useState } from 'react';
import { predictTransaction } from '../api/api';
import { ShieldCheck, ShieldAlert, Loader2, RefreshCw, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';

const PredictTransaction = () => {
  const [formData, setFormData] = useState({
    step: 1,
    type: 'CASH_OUT',
    amount: '',
    oldbalanceOrg: '',
    newbalanceOrig: '',
    oldbalanceDest: '',
    newbalanceDest: '',
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value === '' ? '' : (name === 'type' ? value : Number(value))
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await predictTransaction(formData);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'An error occurred during prediction.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setResult(null);
    setFormData({
      step: 1,
      type: 'CASH_OUT',
      amount: '',
      oldbalanceOrg: '',
      newbalanceOrig: '',
      oldbalanceDest: '',
      newbalanceDest: '',
    });
  };

  const getRiskStyles = (level) => {
    switch (level) {
      case 'High':
        return {
          border: 'border-fraud/40 bg-fraud/5',
          text: 'text-fraud',
          icon: <ShieldAlert className="w-16 h-16 text-fraud mb-4 animate-bounce" />,
          glow: 'shadow-fraud/20'
        };
      case 'Medium':
        return {
          border: 'border-orange-500/40 bg-orange-500/5',
          text: 'text-orange-500',
          icon: <AlertTriangle className="w-16 h-16 text-orange-500 mb-4 animate-pulse" />,
          glow: 'shadow-orange-500/20'
        };
      case 'Low':
      default:
        return {
          border: 'border-legit/40 bg-legit/5',
          text: 'text-legit',
          icon: <ShieldCheck className="w-16 h-16 text-legit mb-4 animate-pulse-slow" />,
          glow: 'shadow-legit/20'
        };
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in slide-in-from-bottom duration-500">
      <header className="text-center">
        <h1 className="text-3xl font-bold text-white tracking-tight">Agentic AI Fraud Analysis</h1>
        <p className="text-dark-400 mt-2">Combined ML patterns and rule-based expert systems</p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
        {/* Form Section */}
        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 mb-6">
              <Info className="w-4 h-4 text-primary-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-widest">Transaction Parameters</h2>
            </div>
            
            <div>
              <label className="stat-label">Transaction Type</label>
              <select 
                name="type" 
                value={formData.type} 
                onChange={handleChange}
                className="input-field w-full mt-1"
              >
                {['CASH_OUT', 'PAYMENT', 'CASH_IN', 'TRANSFER', 'DEBIT'].map(t => (
                  <option key={t} value={t} className="bg-dark-900">{t}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="stat-label">Step (Time)</label>
                <input 
                  type="number" 
                  name="step" 
                  value={formData.step} 
                  onChange={handleChange}
                  className="input-field w-full mt-1"
                  placeholder="1-744"
                  required
                />
              </div>
              <div>
                <label className="stat-label">Amount ($)</label>
                <input 
                  type="number" 
                  name="amount" 
                  value={formData.amount} 
                  onChange={handleChange}
                  className="input-field w-full mt-1"
                  placeholder="0.00"
                  step="0.01"
                  required
                />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/5">
              <h3 className="text-[10px] font-black text-primary-400 uppercase tracking-widest">Origin Account State</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="stat-label">Old Balance</label>
                  <input 
                    type="number" 
                    name="oldbalanceOrg" 
                    value={formData.oldbalanceOrg} 
                    onChange={handleChange}
                    className="input-field w-full mt-1"
                    placeholder="0.00"
                    required
                  />
                </div>
                <div>
                  <label className="stat-label">New Balance</label>
                  <input 
                    type="number" 
                    name="newbalanceOrig" 
                    value={formData.newbalanceOrig} 
                    onChange={handleChange}
                    className="input-field w-full mt-1"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/5">
              <h3 className="text-[10px] font-black text-primary-400 uppercase tracking-widest">Destination Account State</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="stat-label">Old Balance</label>
                  <input 
                    type="number" 
                    name="oldbalanceDest" 
                    value={formData.oldbalanceDest} 
                    onChange={handleChange}
                    className="input-field w-full mt-1"
                    placeholder="0.00"
                    required
                  />
                </div>
                <div>
                  <label className="stat-label">New Balance</label>
                  <input 
                    type="number" 
                    name="newbalanceDest" 
                    value={formData.newbalanceDest} 
                    onChange={handleChange}
                    className="input-field w-full mt-1"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary w-full py-4 mt-6 flex items-center justify-center gap-2 text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Agent Analyzing...
                </>
              ) : 'Start Agentic Analysis'}
            </button>
          </form>
        </div>

        {/* Result Section */}
        <div className="space-y-6 h-full">
          {result ? (
            <div className={`glass-card p-0 overflow-hidden flex flex-col h-full animate-in zoom-in duration-500 shadow-2xl ${getRiskStyles(result.risk_level).border} ${getRiskStyles(result.risk_level).glow}`}>
              {/* Header Header */}
              <div className="p-8 pb-4 flex flex-col items-center text-center">
                {getRiskStyles(result.risk_level).icon}
                <h2 className={`text-3xl font-black tracking-tighter ${getRiskStyles(result.risk_level).text}`}>
                  {result.final_decision.toUpperCase()}
                </h2>
                <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                   <p className="text-[10px] font-black text-dark-400 uppercase">Recommended Action:</p>
                   <p className={`text-[10px] font-black uppercase ${getRiskStyles(result.risk_level).text}`}>{result.recommended_action}</p>
                </div>
              </div>

              <div className="px-8 flex-1 space-y-6 mb-8">
                {/* Score Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                    <p className="stat-label text-[10px]">ML Prediction</p>
                    <p className={`text-lg font-bold ${result.ml_prediction === 'Fraud' ? 'text-fraud' : 'text-legit'}`}>
                      {result.ml_prediction}
                    </p>
                    <div className="mt-2 w-full bg-white/5 h-1 rounded-full overflow-hidden">
                       <div 
                         className={`h-full transition-all duration-1000 ${result.ml_prediction === 'Fraud' ? 'bg-fraud' : 'bg-legit'}`}
                         style={{ width: `${result.fraud_probability_percent}%` }}
                       />
                    </div>
                    <p className="text-[10px] text-dark-500 mt-1">Fraud Probability: {result.fraud_probability_percent}%</p>
                  </div>

                  <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                    <p className="stat-label text-[10px]">Rule Agent Risk</p>
                    <p className={`text-lg font-bold ${
                      result.rule_risk === 'High' ? 'text-fraud' : 
                      result.rule_risk === 'Medium' ? 'text-orange-500' : 'text-legit'
                    }`}>
                      {result.rule_risk}
                    </p>
                    <div className="mt-2 w-full bg-white/5 h-1 rounded-full overflow-hidden">
                       <div 
                         className={`h-full transition-all duration-1000 ${
                            result.rule_risk === 'High' ? 'bg-fraud' : 
                            result.rule_risk === 'Medium' ? 'bg-orange-500' : 'bg-legit'
                         }`}
                         style={{ width: `${result.rule_score}%` }}
                       />
                    </div>
                    <p className="text-[10px] text-dark-500 mt-1">Rule Score: {result.rule_score}/100</p>
                  </div>
                </div>

                {/* Explanation */}
                <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                   <p className="stat-label text-[10px] mb-2 flex items-center gap-2">
                     <Info className="w-3 h-3" /> Agent Explanation
                   </p>
                   <p className="text-sm text-dark-100 leading-relaxed italic">
                     "{result.agent_explanation}"
                   </p>
                </div>

                {/* Triggered Rules */}
                {result.rules_triggered.length > 0 && (
                  <div className="space-y-3">
                    <p className="stat-label text-[10px] flex items-center gap-2">
                      <AlertTriangle className="w-3 h-3" /> Rules Triggered
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {result.rules_triggered.map((rule, idx) => (
                        <span key={idx} className="px-3 py-1 bg-fraud/10 text-fraud border border-fraud/20 rounded-lg text-[10px] font-bold">
                          {rule}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-8 pt-0 mt-auto">
                <button 
                  onClick={resetForm}
                  className="btn-secondary w-full flex items-center justify-center gap-2 py-3"
                >
                  <RefreshCw className="w-4 h-4" />
                  Analyze New Transaction
                </button>
              </div>
            </div>
          ) : error ? (
            <div className="glass-card p-8 h-full border-fraud/30 bg-fraud/5 flex flex-col items-center justify-center text-center">
              <ShieldAlert className="w-12 h-12 text-fraud mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Analysis Failed</h3>
              <p className="text-dark-300">{error}</p>
              <button onClick={() => setError(null)} className="btn-secondary mt-6">Try Again</button>
            </div>
          ) : (
            <div className="glass-card p-8 h-full flex flex-col items-center justify-center text-center opacity-40 border-dashed border-2 border-white/10">
              <div className="relative mb-6">
                <ShieldCheck className="w-24 h-24 text-dark-500" />
                <div className="absolute inset-0 bg-primary-500/10 blur-3xl rounded-full" />
              </div>
              <h3 className="text-2xl font-bold text-white">System Standby</h3>
              <p className="text-dark-500 max-w-sm mt-3 leading-relaxed">
                The agent is ready to analyze. Enter transaction parameters to generate a comprehensive fraud risk report.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PredictTransaction;
