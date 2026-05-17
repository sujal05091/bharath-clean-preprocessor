import React, { useState } from 'react';
import { Upload, FileText, Check, AlertCircle, X, ChevronRight, Loader2, CloudUpload } from 'lucide-react';

const UploadPage = ({ setDatasetInfo, setActiveTab, datasetInfo }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile);
      setError(null);
    } else {
      setError('Please upload a valid CSV file.');
    }
  };

  const onUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://127.0.0.1:8000/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Upload failed');
      }

      const data = await response.json();
      setDatasetInfo({
        name: file.name,
        size: (file.size / 1024).toFixed(2) + ' KB',
        ...data
      });
    } catch (err) {
      setError(`Connection Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold mb-2">Enterprise Input</h2>
          <p className="text-neutral-400">Upload dataset for Databricks Apache Spark processing.</p>
        </div>
        <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 px-4 py-2 rounded-full h-fit">
           <CloudUpload className="text-primary w-4 h-4" />
           <span className="text-xs font-bold text-primary uppercase tracking-widest">Cloud Enabled</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Zone */}
        <div className="space-y-4">
          <div 
            className={`border-2 border-dashed rounded-3xl p-12 text-center transition-all duration-300 ${
              file ? 'border-primary bg-primary/5 shadow-2xl shadow-primary/10' : 'border-neutral-800 hover:border-neutral-600'
            }`}
          >
            <input type="file" accept=".csv" onChange={handleFileChange} className="hidden" id="file-upload" />
            <label htmlFor="file-upload" className="cursor-pointer group">
              <div className="bg-neutral-900 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform border border-border">
                <CloudUpload className="text-primary" size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">{file ? file.name : 'Select Dataset'}</h3>
              <p className="text-neutral-500 text-sm mb-6">CSV format required for Spark clusters</p>
            </label>

            {file && !datasetInfo && (
              <button
                onClick={onUpload}
                disabled={loading}
                className="w-full bg-primary hover:bg-blue-600 text-white font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-xl shadow-primary/20"
              >
                {loading ? <Loader2 className="animate-spin" /> : <ChevronRight />}
                {loading ? 'Moving to Cloud Store...' : 'Stage for Databricks'}
              </button>
            )}
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-6 rounded-2xl flex items-center gap-3">
              <AlertCircle size={20} className="shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Info Card */}
        <div className="bg-card glass rounded-3xl p-8 border border-border">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
            <FileText className="text-primary" /> Pipeline Overview
          </h3>
          <ul className="space-y-6">
            <li className="flex gap-4">
              <span className="text-2xl font-black text-neutral-800 shrink-0 select-none">01</span>
              <div>
                <p className="font-bold">Local Staging</p>
                <p className="text-xs text-neutral-500 leading-relaxed uppercase tracking-tighter">FastAPI validation & temporary storage</p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="text-2xl font-black text-neutral-800 shrink-0 select-none">02</span>
              <div>
                <p className="font-bold">Cloud Ingestion</p>
                <p className="text-xs text-neutral-500 leading-relaxed uppercase tracking-tighter">Chunked delivery to Databricks FileStore (DBFS)</p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="text-2xl font-black text-neutral-800 shrink-0 select-none">03</span>
              <div>
                <p className="font-bold">Spark Execution</p>
                <p className="text-xs text-neutral-500 leading-relaxed uppercase tracking-tighter">Triggering Job ID on remote compute cluster</p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {datasetInfo && datasetInfo.preview && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold">Staged Data Preview</h3>
            <span className="text-xs font-mono bg-neutral-900 px-3 py-1 rounded-full text-neutral-500">
               PATH: {datasetInfo.dbfs_path}
            </span>
          </div>
          
          <div className="overflow-x-auto rounded-3xl border border-border">
            <table className="w-full text-left border-collapse">
              <thead className="bg-neutral-900 border-b border-border">
                <tr>
                  {datasetInfo.columns.map((col) => (
                    <th key={col} className="px-6 py-4 text-xs font-bold text-neutral-500 uppercase tracking-widest">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-card/20">
                {datasetInfo.preview.map((row, i) => (
                  <tr key={i} className="hover:bg-white/5 transition-colors border-b border-border/50 last:border-0 font-medium">
                    {datasetInfo.columns.map((col) => (
                      <td key={col} className="px-6 py-4 text-sm text-neutral-400 truncate max-w-[200px]">{row[col]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end pt-4">
            <button
               onClick={() => setActiveTab('dashboard')}
               className="bg-primary text-white font-bold py-5 px-16 rounded-3xl flex items-center gap-3 hover:scale-105 transition-all shadow-2xl shadow-primary/30 text-lg"
            >
              Analyze Quality on Cloud <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadPage;
