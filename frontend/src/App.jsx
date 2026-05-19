import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import PredictTransaction from './pages/PredictTransaction';
import Alerts from './pages/Alerts';
import AddressScan from './pages/AddressScan';
import BulkScan from './pages/BulkScan';
import ReportDetails from './pages/ReportDetails';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/scan" element={<AddressScan />} />
          <Route path="/bulk" element={<BulkScan />} />
          <Route path="/upload" element={<BulkScan />} /> {/* Backward compatibility */}
          <Route path="/reports" element={<ReportDetails />} />
          <Route path="/predict" element={<PredictTransaction />} />
          <Route path="/alerts" element={<Alerts />} />
          {/* Fallback */}
          <Route path="*" element={<Dashboard />} />
        </Routes>
      </Layout>
    </Router>
  );
}



export default App;

