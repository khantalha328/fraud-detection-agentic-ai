import React, { useEffect, useState } from 'react';
import { ShieldAlert, AlertTriangle, Clock } from 'lucide-react';
import api from '../api/api';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/alerts')
      .then(res => {
        setAlerts(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching alerts:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="text-white text-center py-10">Loading alerts...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold text-white">Fraud Alerts</h1>
        <p className="text-dark-400">Review pending and active high-risk alerts</p>
      </header>

      <div className="glass-card p-6">
        {alerts.length === 0 ? (
          <div className="text-center py-10 text-dark-400">
            <ShieldAlert className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No active alerts. System is clear.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {alerts.map((alert) => (
              <div 
                key={alert.id} 
                className={`p-4 rounded-xl border flex items-start gap-4 transition-all hover:bg-white/5 ${
                  alert.risk_level === 'High' 
                    ? 'border-fraud/30 bg-fraud/10' 
                    : 'border-yellow-500/30 bg-yellow-500/10'
                }`}
              >
                <div className={`p-3 rounded-lg ${alert.risk_level === 'High' ? 'bg-fraud/20 text-fraud' : 'bg-yellow-500/20 text-yellow-500'}`}>
                  {alert.risk_level === 'High' ? <ShieldAlert className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-semibold text-white">{alert.title}</h3>
                    <span className="text-xs text-dark-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(alert.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-dark-300 mt-1">{alert.message}</p>
                  <div className="flex items-center gap-4 mt-3">
                    <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded ${
                      alert.risk_level === 'High' ? 'bg-fraud text-white' : 'bg-yellow-500 text-black'
                    }`}>
                      {alert.risk_level} RISK
                    </span>
                    <span className="text-xs text-dark-400 uppercase tracking-widest font-semibold border border-dark-600 px-2 py-1 rounded">
                      Txn #{alert.transaction_id}
                    </span>
                    <span className="text-xs text-primary-400 uppercase tracking-widest font-semibold border border-primary-900 px-2 py-1 rounded">
                      {alert.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Alerts;
