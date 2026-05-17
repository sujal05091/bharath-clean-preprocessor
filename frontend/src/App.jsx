import React, { useState } from 'react';
import { Upload, LayoutDashboard, Download, Trash2, CheckCircle, AlertCircle, Loader2, ChevronRight, BarChart3, Database } from 'lucide-react';
import UploadPage from './components/UploadPage';
import Dashboard from './components/Dashboard';
import ResultsPage from './components/ResultsPage';

const App = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [datasetInfo, setDatasetInfo] = useState(null);
  const [processResult, setProcessResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const sidebarItems = [
    { id: 'upload', name: 'Upload Data', icon: Upload },
    { id: 'dashboard', name: 'Insights Dashboard', icon: LayoutDashboard, disabled: !datasetInfo },
    { id: 'results', name: 'Cleaned Results', icon: CheckCircle, disabled: !processResult },
  ];

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 glass border-r border-border flex flex-col">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-primary/20 p-2 rounded-lg">
            <Database className="text-primary w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-white to-neutral-400 bg-clip-text text-transparent">
            BharatClean
          </h1>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => !item.disabled && setActiveTab(item.id)}
              disabled={item.disabled}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === item.id
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : item.disabled
                  ? 'opacity-40 cursor-not-allowed text-neutral-500'
                  : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.name}</span>
              {activeTab === item.id && <ChevronRight size={16} className="ml-auto" />}
            </button>
          ))}
        </nav>

        <div className="p-6">
          <div className="bg-neutral-900/50 rounded-2xl p-4 border border-border">
            <p className="text-xs text-neutral-500 mb-1">Status</p>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${datasetInfo ? 'bg-secondary animate-pulse' : 'bg-neutral-600'}`} />
              <span className="text-sm font-medium">{datasetInfo ? 'Data Ready' : 'Awaiting Data'}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-background p-8">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'upload' && (
            <UploadPage 
              setDatasetInfo={setDatasetInfo} 
              setActiveTab={setActiveTab}
              datasetInfo={datasetInfo}
            />
          )}
          {activeTab === 'dashboard' && (
            <Dashboard 
              datasetInfo={datasetInfo} 
              setProcessResult={setProcessResult}
              processResult={processResult}
              setActiveTab={setActiveTab}
            />
          )}
          {activeTab === 'results' && (
             <ResultsPage 
               processResult={processResult} 
             />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
