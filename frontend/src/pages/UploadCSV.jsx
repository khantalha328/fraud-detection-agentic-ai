import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

const UploadCSV = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile);
      setStatus(null);
    } else {
      alert('Please upload a valid CSV file.');
    }
  };

  const handleUpload = () => {
    if (!file) return;
    setUploading(true);
    // Simulate upload and processing
    setTimeout(() => {
      setUploading(false);
      setStatus('success');
    }, 2000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-top duration-500">
      <header className="text-center">
        <h1 className="text-3xl font-bold text-white">Bulk Batch Processing</h1>
        <p className="text-dark-400 mt-2">Upload a CSV file for high-volume fraud detection</p>
      </header>

      <div className="glass-card p-12">
        {!status ? (
          <div className="flex flex-col items-center">
            <div className={`w-full h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all duration-300 ${
              file ? 'border-primary-500 bg-primary-500/5' : 'border-white/10 hover:border-white/20'
            }`}>
              <input 
                type="file" 
                accept=".csv" 
                onChange={handleFileChange} 
                className="hidden" 
                id="file-upload" 
              />
              <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                <Upload className={`w-12 h-12 mb-4 ${file ? 'text-primary-400' : 'text-dark-500'}`} />
                <span className="text-lg font-medium text-white">
                  {file ? file.name : 'Click to select CSV'}
                </span>
                <span className="text-sm text-dark-500 mt-1">or drag and drop here</span>
              </label>
            </div>

            {file && (
              <div className="w-full mt-8 space-y-6">
                <div className="bg-white/5 p-4 rounded-xl flex items-center gap-4">
                  <FileText className="text-primary-400" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{file.name}</p>
                    <p className="text-xs text-dark-500">{(file.size / 1024).toFixed(2)} KB</p>
                  </div>
                </div>

                <button 
                  onClick={handleUpload}
                  disabled={uploading}
                  className="btn-primary w-full py-4 flex items-center justify-center gap-2"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing File...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Start Analysis
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8 animate-in zoom-in duration-300">
            <div className="w-20 h-20 bg-legit/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-legit" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Processing Complete</h2>
            <p className="text-dark-400 mb-8">
              We've analyzed 1,240 transactions. 12 potential threats were identified and added to the reports.
            </p>
            <div className="flex gap-4 justify-center">
              <button 
                onClick={() => setStatus(null)}
                className="btn-secondary"
              >
                Upload Another
              </button>
              <button className="btn-primary">View Reports</button>
            </div>
          </div>
        )}
      </div>

      <div className="glass-card p-6 border-primary-500/20 bg-primary-500/5">
        <div className="flex gap-4">
          <AlertCircle className="text-primary-400 shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">CSV Format Requirement</h4>
            <p className="text-sm text-dark-400 mt-1">
              Your CSV should include headers: <code>step, type, amount, oldbalanceOrg, newbalanceOrig, oldbalanceDest, newbalanceDest</code>. Non-conforming files will be rejected.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadCSV;
