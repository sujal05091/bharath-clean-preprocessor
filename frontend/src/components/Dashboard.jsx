import React, { useState, useEffect, useRef } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Loader2, CheckCircle2, AlertTriangle, Info, Zap, Download, ChevronRight, Server, Cloud, Database } from 'lucide-react';

const Dashboard = ({ datasetInfo, setProcessResult, processResult, setActiveTab }) => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, triggered, running, downloading, completed
  const [runId, setRunId] = useState(null);
  const [error, setError] = useState(null);
  const pollingRef = useRef(null);

  const triggerDatabricks = async () => {
    setLoading(true);
    setStatus('triggered');
    setError(null);
    try {
      const response = await fetch('http://127.0.0.1:8000/process', { method: 'POST' });
      if (!response.ok) throw new Error('Failed to trigger Databricks job');
      const data = await response.json();
      setRunId(data.run_id);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  // Polling Logic
  useEffect(() => {
    if (runId && !processResult) {
      setStatus('running');
      pollingRef.current = setInterval(async () => {
        try {
          const response = await fetch(`http://127.0.0.1:8000/status/${runId}`);
          const data = await response.json();

          if (data.result_state === 'SUCCESS') {
            clearInterval(pollingRef.current);
            setStatus('completed');
            setProcessResult(data);
            setLoading(false);
          } else if (data.result_state === 'FAILED') {
            clearInterval(pollingRef.current);
            setError(`Databricks Job Failed: ${data.message}`);
            setLoading(false);
          }
          // Otherwise keep polling
        } catch (err) {
          console.error("Polling error:", err);
        }
      }, 5000); // Poll every 5 seconds
    }
    return () => clearInterval(pollingRef.current);
  }, [runId, processResult]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
  const insights = processResult?.insights;

  const pieData = insights?.errorBreakdown?.map((item, index) => ({
    name: item.type,
    value: item.count
  })) || [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Cloud className="text-primary" /> Databricks Intelligence
          </h2>
          <p className="text-neutral-400">Remote processing on Apache Spark cluster</p>
        </div>
        {!processResult && (
          <button
            onClick={triggerDatabricks}
            disabled={loading}
            className="bg-secondary hover:bg-emerald-600 text-white font-bold py-4 px-8 rounded-2xl flex items-center gap-3 transition-all shadow-lg shadow-secondary/20 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Zap size={20} />}
            {loading ? 'Processing on Cluster...' : 'Run Databricks Job'}
          </button>
        )}
      </div>

      {loading && !processResult && (
        <div className="bg-card/30 glass rounded-3xl border border-border p-12 flex flex-col items-center text-center space-y-6">
           <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
              <Server className="w-16 h-16 text-primary animate-pulse relative z-10" />
           </div>
           <div>
              <h3 className="text-2xl font-bold capitalize">{status} ...</h3>
              <p className="text-neutral-400 max-w-md mt-2">
                BharatClean is communicating with your Databricks workspace. This process involves cluster allocation and distributed cleaning logic.
              </p>
           </div>
           
           <div className="w-full max-w-md h-2 bg-neutral-800 rounded-full overflow-hidden">
              <div className="h-full bg-primary animate-progress-indefinite" />
           </div>

           {runId && <p className="text-xs text-neutral-600 font-mono">Run ID: {runId}</p>}
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-8 rounded-3xl flex flex-col items-center gap-4 text-center">
          <AlertTriangle size={32} />
          <h3 className="text-xl font-bold">Pipeline Error</h3>
          <p className="text-sm opacity-80">{error}</p>
          <a 
            href="https://dbc-83fc8cd9-a0ef.cloud.databricks.com/?o=83fc8cd9-a0ef-48c8-b9f1-3c580b9061cd#job/855292541175770"
            target="_blank" 
            rel="noopener noreferrer"
            className="text-white underline font-bold mt-2 hover:no-underline"
          >
            Click here to see the EXACT Databricks Error
          </a>
        </div>
      )}

      {processResult && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-card/50 glass border border-border p-6 rounded-3xl space-y-2">
              <p className="text-neutral-500 text-sm uppercase tracking-wider font-bold">Cloud Quality</p>
              <p className="text-4xl font-extrabold text-white">{insights?.dataQualityScore}%</p>
            </div>
            <div className="bg-card/50 glass border border-border p-6 rounded-3xl space-y-2">
              <p className="text-neutral-500 text-sm uppercase tracking-wider font-bold">Spark Rows</p>
              <p className="text-4xl font-extrabold text-white">{insights?.totalRows}</p>
            </div>
             <div className="bg-card/50 glass border border-border p-6 rounded-3xl space-y-2 lg:col-span-2">
               <p className="text-neutral-500 text-sm uppercase tracking-wider font-bold">Infrastructure</p>
               <div className="flex items-center gap-3 py-2">
                  <div className="bg-primary/20 p-2 rounded-lg"><Database className="text-primary h-5 w-5" /></div>
                  <p className="font-bold text-lg">Unity Catalog / DBFS</p>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-card/40 glass p-8 rounded-3xl border border-border min-h-[400px]">
              <h3 className="text-xl font-bold mb-6">Cleaning Summary</h3>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {pieData.map((entry, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#16161a', border: 'none', borderRadius: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-card/40 glass p-8 rounded-3xl border border-border flex flex-col justify-center">
               <div className="space-y-4">
                  <h3 className="text-xl font-bold">Databricks Cluster Verified</h3>
                  <div className="flex items-center gap-2 text-secondary font-medium">
                     <CheckCircle2 size={18} /> Optimization Complete
                  </div>
                  <p className="text-neutral-400 text-sm leading-relaxed">
                    Data was processed using a multi-node Spark cluster. All Indian city aliases and currency formats were normalized according to enterprise standards.
                  </p>
                  <button
                    onClick={() => setActiveTab('results')}
                    className="w-full bg-primary hover:bg-blue-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all"
                  >
                    Explore Cleaned Data <ChevronRight />
                  </button>
               </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
