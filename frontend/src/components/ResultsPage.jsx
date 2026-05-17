import React from 'react';
import { Download, CheckCircle, ArrowRight, Table as TableIcon, FileSpreadsheet, Sparkles } from 'lucide-react';

const ResultsPage = ({ processResult }) => {
  if (!processResult) return null;

  const handleDownload = () => {
    window.open('http://127.0.0.1:8000/download', '_blank');
  };

  const columns = processResult.cleanPreview.length > 0 ? Object.keys(processResult.cleanPreview[0]) : [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <Sparkles className="text-primary" /> Dataset Cleaned
          </h2>
          <p className="text-neutral-400">Your data has been processed using AI normalization rules.</p>
        </div>
        <button
          onClick={handleDownload}
          className="bg-white text-black hover:bg-neutral-200 font-bold py-4 px-8 rounded-2xl flex items-center gap-3 transition-all shadow-lg"
        >
          <Download size={20} />
          Download CSV
        </button>
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-3xl p-8 flex items-center gap-6">
        <div className="bg-primary/20 p-4 rounded-2xl">
          <CheckCircle className="text-primary w-8 h-8" />
        </div>
        <div>
          <h3 className="text-xl font-bold mb-1 border-b border-primary/20 w-fit pb-1">Optimization Complete</h3>
          <p className="text-neutral-400">
            Standardized currency formats, resolved city name inconsistencies, and removed duplicates.
          </p>
        </div>
      </div>

      {/* Clean Preview */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
           <TableIcon className="text-neutral-500" size={20} />
           <h3 className="text-xl font-bold">Processed Data Preview</h3>
        </div>
        
        <div className="overflow-x-auto rounded-3xl border border-border shadow-2xl">
          <table className="w-full text-left border-collapse">
            <thead className="bg-neutral-900/80 backdrop-blur-sm sticky top-0">
              <tr>
                {columns.map((col) => (
                  <th key={col} className="px-6 py-5 text-sm font-bold text-neutral-300 border-b border-border">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-card/20 divide-y divide-border/50">
              {processResult.cleanPreview.map((row, i) => (
                <tr key={i} className="hover:bg-primary/5 transition-colors group">
                  {columns.map((col) => (
                    <td key={col} className="px-6 py-4 text-sm text-neutral-400 group-hover:text-white transition-colors">
                      {row[col]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-neutral-900/50 p-6 rounded-2xl border border-border">
          <FileSpreadsheet className="text-secondary mb-3" />
          <h4 className="font-bold mb-1">CSV Standard</h4>
          <p className="text-sm text-neutral-500">RFC 4180 compliant output</p>
        </div>
        <div className="bg-neutral-900/50 p-6 rounded-2xl border border-border">
          <CheckCircle className="text-primary mb-3" />
          <h4 className="font-bold mb-1">Deduplicated</h4>
          <p className="text-sm text-neutral-500">Duplicate rows removed via Spark</p>
        </div>
        <div className="bg-neutral-900/50 p-6 rounded-2xl border border-border">
          <ArrowRight className="text-accent mb-3" />
          <h4 className="font-bold mb-1">ML Ready</h4>
          <p className="text-sm text-neutral-500">Feature engineering compatible</p>
        </div>
      </div>
    </div>
  );
};

export default ResultsPage;
