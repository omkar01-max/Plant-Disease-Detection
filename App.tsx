
import React, { useState, useCallback, useEffect } from 'react';
import { analyzePlantImage } from './services/geminiService';
import { AnalysisState, PlantDiagnosis, HistoryItem } from './types';
import { 
  Leaf, 
  Upload, 
  Camera, 
  AlertCircle, 
  CheckCircle2, 
  Info, 
  RefreshCcw, 
  History,
  ShieldAlert,
  Droplets,
  Sprout
} from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AnalysisState>({
    isAnalyzing: false,
    result: null,
    error: null,
    imagePreview: null,
  });
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Load history from local storage
  useEffect(() => {
    const saved = localStorage.getItem('flora_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  const saveToHistory = useCallback((diagnosis: PlantDiagnosis, image: string) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      image,
      diagnosis,
    };
    const updated = [newItem, ...history].slice(0, 10);
    setHistory(updated);
    localStorage.setItem('flora_history', JSON.stringify(updated));
  }, [history]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setState(prev => ({ 
        ...prev, 
        imagePreview: base64, 
        isAnalyzing: true, 
        error: null,
        result: null 
      }));

      try {
        const result = await analyzePlantImage(base64);
        setState(prev => ({ ...prev, result, isAnalyzing: false }));
        saveToHistory(result, base64);
      } catch (err: any) {
        setState(prev => ({ 
          ...prev, 
          isAnalyzing: false, 
          error: err.message || "An unexpected error occurred" 
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const resetAnalysis = () => {
    setState({
      isAnalyzing: false,
      result: null,
      error: null,
      imagePreview: null,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-600 p-2 rounded-lg">
              <Leaf className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
              FloraDoc AI
            </h1>
          </div>
          <button 
            onClick={() => {}} 
            className="flex items-center gap-2 text-slate-500 hover:text-emerald-600 transition-colors"
          >
            <History size={18} />
            <span className="hidden sm:inline font-medium text-sm">History</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        {!state.imagePreview ? (
          <section className="flex flex-col items-center text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="max-w-2xl space-y-4">
              <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Instantly Diagnose Your <span className="text-emerald-600">Plant's Health</span>
              </h2>
              <p className="text-lg text-slate-600">
                Upload a photo of a leaf or plant. Our AI-powered CNN analysis will identify the species and detect potential diseases in seconds.
              </p>
            </div>

            <div className="w-full max-w-xl">
              <label className="group relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-emerald-200 bg-emerald-50/30 hover:bg-emerald-50 rounded-2xl cursor-pointer transition-all hover:border-emerald-400">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <div className="bg-emerald-100 p-4 rounded-full group-hover:scale-110 transition-transform mb-4">
                    <Upload className="w-8 h-8 text-emerald-600" />
                  </div>
                  <p className="mb-2 text-sm text-slate-700 font-semibold">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-slate-500">
                    JPG, PNG, WebP (Max 10MB)
                  </p>
                </div>
                <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleImageUpload}
                  disabled={state.isAnalyzing}
                />
              </label>
              
              <div className="mt-8 grid grid-cols-2 gap-4 text-left">
                <div className="p-4 bg-white rounded-xl border border-slate-100 flex gap-3">
                  <div className="text-emerald-500"><CheckCircle2 size={20} /></div>
                  <div>
                    <h4 className="font-bold text-sm">95%+ Accuracy</h4>
                    <p className="text-xs text-slate-500">Trained on millions of botanical samples.</p>
                  </div>
                </div>
                <div className="p-4 bg-white rounded-xl border border-slate-100 flex gap-3">
                  <div className="text-emerald-500"><Droplets size={20} /></div>
                  <div>
                    <h4 className="font-bold text-sm">Treatment Advice</h4>
                    <p className="text-xs text-slate-500">Actionable steps to save your plants.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Left Column: Image Preview */}
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-black border-4 border-white">
                <img 
                  src={state.imagePreview} 
                  alt="Uploaded leaf" 
                  className="w-full h-auto object-contain max-h-[60vh]"
                />
                {state.isAnalyzing && (
                  <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center text-white">
                    <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-lg font-medium animate-pulse">Analyzing leaf patterns...</p>
                  </div>
                )}
              </div>
              
              {!state.isAnalyzing && (
                <button 
                  onClick={resetAnalysis}
                  className="w-full py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <RefreshCcw size={18} />
                  Diagnose Another Plant
                </button>
              )}
            </div>

            {/* Right Column: Analysis Results */}
            <div className="space-y-6">
              {state.error && (
                <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-700 flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                  <AlertCircle className="shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Analysis Failed</p>
                    <p className="text-sm opacity-90">{state.error}</p>
                  </div>
                </div>
              )}

              {state.result && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-6">
                  {/* Status Banner */}
                  <div className={`p-6 rounded-2xl flex items-center justify-between ${
                    state.result.healthStatus === 'Healthy' 
                      ? 'bg-emerald-50 border border-emerald-100 text-emerald-900' 
                      : 'bg-amber-50 border border-amber-100 text-amber-900'
                  }`}>
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-full ${
                        state.result.healthStatus === 'Healthy' ? 'bg-emerald-200' : 'bg-amber-200'
                      }`}>
                        {state.result.healthStatus === 'Healthy' ? <CheckCircle2 /> : <ShieldAlert />}
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider opacity-70">Health Status</p>
                        <h3 className="text-2xl font-black">{state.result.healthStatus === 'Healthy' ? 'Healthy Plant' : state.result.diseaseName || 'Disease Detected'}</h3>
                      </div>
                    </div>
                    <div className="text-right hidden sm:block">
                      <p className="text-xs font-bold uppercase tracking-wider opacity-70">Confidence</p>
                      <p className="text-xl font-black">{(state.result.confidenceScore * 100).toFixed(0)}%</p>
                    </div>
                  </div>

                  {/* Identification Card */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex items-center gap-2 text-emerald-600 mb-4">
                      <Sprout size={20} />
                      <h4 className="font-bold uppercase tracking-widest text-xs">Identification</h4>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900">{state.result.plantName}</h3>
                    <p className="italic text-slate-500 mb-4">{state.result.scientificName}</p>
                    <p className="text-slate-600 leading-relaxed text-sm">
                      {state.result.additionalNotes}
                    </p>
                  </div>

                  {/* Symptoms & Causes */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                      <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
                        <Info size={16} className="text-blue-500" /> Symptoms
                      </h4>
                      <ul className="space-y-2">
                        {state.result.symptoms.map((s, i) => (
                          <li key={i} className="text-sm text-slate-600 flex gap-2">
                            <span className="text-emerald-500">•</span> {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                      <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
                        <AlertCircle size={16} className="text-amber-500" /> Possible Causes
                      </h4>
                      <ul className="space-y-2">
                        {state.result.possibleCauses.map((c, i) => (
                          <li key={i} className="text-sm text-slate-600 flex gap-2">
                            <span className="text-emerald-500">•</span> {c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Treatment Plan */}
                  <div className="bg-emerald-900 p-6 rounded-2xl text-white shadow-xl">
                    <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                      <Droplets size={20} className="text-emerald-400" /> Recommended Actions
                    </h4>
                    <div className="space-y-4">
                      {state.result.treatmentPlan.map((step, i) => (
                        <div key={i} className="flex gap-3">
                          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-800 text-xs font-bold shrink-0">{i + 1}</span>
                          <p className="text-sm text-emerald-50 leading-tight">{step}</p>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mt-6 pt-6 border-t border-emerald-800">
                      <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3">Prevention</h5>
                      <div className="flex flex-wrap gap-2">
                        {state.result.preventativeMeasures.map((m, i) => (
                          <span key={i} className="px-3 py-1 bg-emerald-800/50 rounded-full text-[10px] font-semibold">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Recent History Section */}
        {history.length > 0 && !state.imagePreview && (
          <section className="mt-20 border-t border-slate-200 pt-12">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <History className="text-slate-400" /> Recent Scans
              </h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {history.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-white rounded-xl overflow-hidden shadow-sm border border-slate-100 group cursor-pointer hover:border-emerald-300 transition-all"
                  onClick={() => {
                    setState({
                      isAnalyzing: false,
                      result: item.diagnosis,
                      error: null,
                      imagePreview: item.image
                    });
                  }}
                >
                  <div className="aspect-square relative overflow-hidden">
                    <img src={item.image} alt={item.diagnosis.plantName} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    <div className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.diagnosis.healthStatus === 'Healthy' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
                    }`}>
                      {item.diagnosis.healthStatus === 'Healthy' ? 'Healthy' : 'Diseased'}
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="font-bold text-xs truncate text-slate-900">{item.diagnosis.plantName}</p>
                    <p className="text-[10px] text-slate-500">{new Date(item.timestamp).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-12 mt-auto">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4 opacity-50 grayscale">
            <Leaf className="w-5 h-5" />
            <span className="font-bold">FloraDoc AI</span>
          </div>
          <p className="text-sm text-slate-400 mb-2">Powered by advanced CNN Vision Architecture & Google Gemini 3</p>
          <p className="text-[10px] text-slate-300">© 2024 FloraDoc Diagnostic Systems. Not intended as medical or professional agricultural advice.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
