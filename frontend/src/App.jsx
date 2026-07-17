import React, { useState, useEffect } from 'react';
import { Sparkles, Terminal, Activity, AlertCircle, RefreshCw } from 'lucide-react';
import AdForm from './components/AdForm';
import PreviewCanvas from './components/PreviewCanvas';
import HistoryLog from './components/HistoryLog';
import { generateAdCreative, checkBackendHealth } from './utils/api';

export default function App() {
  const [currentAd, setCurrentAd] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [backendStatus, setBackendStatus] = useState('checking'); // checking | online | offline

  // Load history from LocalStorage on mount
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('ad_generator_history');
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory);
        if (Array.isArray(parsed)) {
          setHistory(parsed);
          // Auto-select the most recent generation if it exists
          if (parsed.length > 0) {
            setCurrentAd(parsed[0]);
          }
        }
      }
    } catch (e) {
      console.warn('[Storage load warning] Failed to parse history from local storage:', e);
    }
    verifyBackendConnection();
  }, []);

  const verifyBackendConnection = async () => {
    setBackendStatus('checking');
    const health = await checkBackendHealth();
    if (health && health.status === 'healthy') {
      setBackendStatus('online');
    } else {
      setBackendStatus('offline');
    }
  };

  const handleGenerate = async (formData) => {
    setIsGenerating(true);
    setError(null);
    try {
      const generatedData = await generateAdCreative(formData);
      
      setCurrentAd(generatedData);
      
      // Update history (prepend new items to keep chronological order)
      setHistory((prevHistory) => {
        const updated = [generatedData, ...prevHistory];
        localStorage.setItem('ad_generator_history', JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectAd = (ad) => {
    setCurrentAd(ad);
    setError(null);
  };

  const handleDeleteAd = (id) => {
    setHistory((prevHistory) => {
      const updated = prevHistory.filter((item) => item.id !== id);
      localStorage.setItem('ad_generator_history', JSON.stringify(updated));
      
      // If we are deleting the currently viewed ad, pivot preview selection
      if (currentAd && currentAd.id === id) {
        setCurrentAd(updated.length > 0 ? updated[0] : null);
      }
      return updated;
    });
  };

  return (
    <div className="flex-1 flex flex-col radial-glow min-h-screen">
      {/* Header Navigation */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-brand-500/20">
              <Sparkles size={18} className="text-white" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
                AI Ad Creative Generator
              </h1>
              <p className="text-[10px] text-slate-500 font-medium tracking-wide uppercase">
                Ad agency synthesis suite
              </p>
            </div>
          </div>

          {/* Backend Connection Health Badge */}
          <div className="flex items-center gap-3">
            <button
              onClick={verifyBackendConnection}
              title="Refresh connection status"
              className="p-1.5 hover:bg-slate-900 border border-transparent hover:border-slate-800 rounded-lg text-slate-500 hover:text-slate-300 transition-all duration-150"
            >
              <RefreshCw size={14} className={backendStatus === 'checking' ? 'animate-spin text-brand-400' : ''} />
            </button>
            {backendStatus === 'online' ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xxs font-medium bg-emerald-500/10 text-emerald-450 border border-emerald-500/25">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-slow"></span>
                API Connected
              </span>
            ) : backendStatus === 'offline' ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xxs font-medium bg-amber-500/10 text-amber-455 border border-amber-500/25">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                API Offline (Using Mocks)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xxs font-medium bg-slate-850 text-slate-400 border border-slate-800">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                Checking Connection
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
        
        {/* Connection Offline/Keys Warning Banner */}
        {backendStatus === 'offline' && (
          <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="text-amber-500 flex-shrink-0 mt-0.5" size={16} />
            <div className="text-xs text-slate-400 leading-normal">
              <span className="font-semibold text-slate-200">Local environment detection alert:</span> The frontend cannot reach the API server at <code className="bg-slate-900 border border-slate-850 px-1 py-0.5 rounded text-amber-400 font-mono text-[10px]">{import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}</code>. 
              Please ensure your Node.js backend server is running. You can start it by running <code className="bg-slate-900 border border-slate-850 px-1 py-0.5 rounded text-brand-400 font-mono text-[10px]">npm run start</code> or <code className="bg-slate-900 border border-slate-850 px-1 py-0.5 rounded text-brand-400 font-mono text-[10px]">npm run dev</code> inside the <code className="font-mono text-[10px] text-slate-300">/backend</code> folder.
            </div>
          </div>
        )}

        {/* API Error Box */}
        {error && (
          <div className="bg-red-500/5 border border-red-500/25 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={16} />
            <div className="text-xs text-slate-400 leading-normal">
              <span className="font-semibold text-slate-200">Creative Synthesis Failed:</span> {error}
            </div>
          </div>
        )}

        {/* Split Grid Layout (Form & Preview Canvas) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Inputs Section */}
          <section className="lg:col-span-5 glass-panel rounded-2xl p-6 md:p-8 space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="font-display font-bold text-lg text-slate-100">Ad Creative Blueprint</h2>
              <p className="text-xs text-slate-500 mt-1">
                Configure brand parameters to synthesize highly optimized copy templates and graphic backgrounds.
              </p>
            </div>
            <AdForm onSubmit={handleGenerate} isGeneratingCreative={isGenerating} />
          </section>

          {/* Canvas Render Panel */}
          <section className="lg:col-span-7 flex flex-col items-center justify-center bg-slate-900/10 border border-slate-900 rounded-2xl p-6 md:p-8 min-h-[480px]">
            <div className="w-full flex items-center justify-between border-b border-slate-900 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-brand-500 animate-pulse-slow"></div>
                <h3 className="font-display font-bold text-slate-200 text-sm">Live Aspect Preview</h3>
              </div>
              {currentAd && (
                <span className="text-[10px] text-slate-500 font-mono tracking-wider">
                  ID: {currentAd.id}
                </span>
              )}
            </div>
            <PreviewCanvas adData={currentAd} isGenerating={isGenerating} />
          </section>
        </div>

        {/* Generation History Log Grid */}
        <section className="border-t border-slate-900 pt-8">
          <HistoryLog
            historyList={history}
            onSelectAd={handleSelectAd}
            onDeleteAd={handleDeleteAd}
            activeAdId={currentAd ? currentAd.id : null}
          />
        </section>
      </main>

      {/* Workspace Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 mt-16 text-center text-xs text-slate-600">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <Terminal size={14} className="text-slate-700" />
            <span>AI Ad Creative Studio. Node/Express Backend + React SPA.</span>
          </div>
          <div>
            <span>Version 1.0.0 (Production-Ready)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
