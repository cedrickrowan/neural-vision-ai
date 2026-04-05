import React, { useState, useEffect, useMemo } from 'react';
import { 
  Brain, Zap, Activity, ShieldCheck, RefreshCw, 
  Cpu, Layers, Crosshair, BarChart3, Binary, Flame, Snowflake, 
  Timer, Gauge, TrendingUp, History, Info, 
  ChevronRight, ArrowUpDown, Hash, Scale, Target, LineChart, Shield,
  ScatterChart, Box, Server, Signal, AlertTriangle, CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CoreAnalysisEngine, StatisticalData } from '@/lib/CoreAnalysisEngine';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { toast } from 'sonner';

const VOLATILITIES = [
  { value: "R_10", label: "Volatility 10 Index" },
  { value: "R_25", label: "Volatility 25 Index" },
  { value: "R_50", label: "Volatility 50 Index" },  
  { value: "R_75", label: "Volatility 75 Index" },
  { value: "R_100", label: "Volatility 100 Index" },
  { value: "R_200", label: "Volatility 200 Index" },
  { value: "R_300", label: "Volatility 300 Index" },
  { value: "1HZ10V", label: "Volatility 10 (1s) Index" },
  { value: "1HZ25V", label: "Volatility 25 (1s) Index" },
  { value: "1HZ50V", label: "Volatility 50 (1s) Index" },
  { value: "1HZ75V", label: "Volatility 75 (1s) Index" },
  { value: "1HZ100V", label: "Volatility 100 (1s) Index" },
  { value: "1HZ200V", label: "Volatility 200 (1s) Index" },
  { value: "1HZ300V", label: "Volatility 300 (1s) Index" },
  { value: "JD10", label: "Jump 10 Index" },
  { value: "JD25", label: "Jump 25 Index" },
  { value: "JD50", label: "Jump 50 Index" },
  { value: "JD75", label: "Jump 75 Index" },
  { value: "JD100", label: "Jump 100 Index" },
];

const NeuralQuantPro = () => {
  const [symbol, setSymbol] = useState("R_100");
  const [stats, setStats] = useState<StatisticalData | null>(null);
  const engine = useMemo(() => new CoreAnalysisEngine(setStats), []);

  useEffect(() => {
    engine.connect(symbol);
    return () => engine.disconnect();
  }, [symbol, engine]);

  const directionContext = useMemo(() => {
    if (!stats) return null;
    const evenPct = (stats.splits.even * 100).toFixed(0);
    const oddPct = (stats.splits.odd * 100).toFixed(0);
    const overPct = (stats.splits.high * 100).toFixed(0);
    const underPct = (stats.splits.low * 100).toFixed(0);
    
    const isEven = stats.prediction.digit % 2 === 0;
    const isHigh = stats.prediction.digit >= 5;
    return {
      parity: isEven ? 'Even' : 'Odd',
      range: isHigh ? 'Over' : 'Under',
      parityConf: isEven ? evenPct : oddPct,
      rangeConf: isHigh ? overPct : underPct
    };
  }, [stats]);

  if (!stats) {
    return (
      <div className="w-full max-w-2xl mx-auto flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="animate-spin text-purple-500 w-12 h-12" />
          <p className="text-zinc-500 font-mono text-sm animate-pulse tracking-widest uppercase">Initializing Quantum Neural State...</p>
        </div>
      </div>
    );
  }

  const isHighConfidence = stats.prediction.confidence > 75;
  const isEntryPhase = stats.countdown >= 4; // First 2 seconds of the 5s window
  const isSystemReady = stats.systemStatus.isReady;

  if (!directionContext) return null;

  return (
    <div className="w-full max-w-7xl mx-auto bg-zinc-950/90 backdrop-blur-3xl p-4 md:p-8 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden group font-sans">
      {/* BACKGROUND ELEMENTS */}
      <div className="absolute -top-24 -left-24 w-64 h-64 bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 relative z-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 rounded-2xl border border-purple-500/20">
            <Cpu size={24} className="text-purple-400" />
          </div>
          <div>
            <h3 className="text-lg font-black tracking-widest text-white uppercase flex items-center gap-2">
              NeuralQuant<span className="text-purple-500">PRO</span>
              <span className="text-[10px] bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full border border-purple-500/30 font-black">V8.0-STABLE</span>
            </h3>
            <div className="flex items-center gap-2">
               <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tighter">Core Statistical Ensemble Engine</p>
               {isSystemReady ? (
                 <span className="flex items-center gap-1 text-[8px] text-emerald-400 font-black uppercase tracking-widest bg-emerald-400/10 px-1.5 rounded">
                   <CheckCircle2 size={8} /> Ready
                 </span>
               ) : (
                 <span className="flex items-center gap-1 text-[8px] text-orange-400 font-black uppercase tracking-widest bg-orange-400/10 px-1.5 rounded animate-pulse">
                   <AlertTriangle size={8} /> Calibrating ({stats.systemStatus.dataPoints}/50)
                 </span>
               )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <Select value={symbol} onValueChange={setSymbol}>
            <SelectTrigger className="w-full md:w-[220px] bg-zinc-900/50 border-white/10 text-white rounded-xl focus:ring-purple-500">
              <SelectValue placeholder="Select Volatility" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-white/10 text-white max-h-[300px]">
              {VOLATILITIES.map(v => (
                <SelectItem key={v.value} value={v.value}>{v.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2 px-3 py-2 bg-purple-500/10 rounded-xl border border-purple-500/20">
            <div className="flex flex-col">
              <span className="text-[8px] text-zinc-500 font-black uppercase leading-none mb-1">Latency</span>
              <div className="flex items-center gap-2">
                <motion.div 
                  animate={{ opacity: [1, 0.4, 1], scale: [1, 1.2, 1] }} 
                  transition={{ repeat: Infinity, duration: 1 }}
                  className={`w-1.5 h-1.5 rounded-full ${stats.systemStatus.latencyHealth === 'optimal' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-orange-500'}`}
                />
                <span className={`text-[10px] font-mono font-bold uppercase tracking-widest ${stats.systemStatus.latencyHealth === 'optimal' ? 'text-emerald-400' : 'text-orange-400'}`}>
                  {stats.latency.toFixed(0)}ms
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* LEFT COLUMN: MAIN PREDICTION */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <motion.div 
            layout
            className={`relative p-8 rounded-[2.5rem] border transition-all duration-500 bg-gradient-to-br from-zinc-900 to-black overflow-hidden ${isHighConfidence ? 'border-purple-500 shadow-[0_0_60px_rgba(168,85,247,0.25)]' : 'border-zinc-800'}`}
          >
            {/* ENTRY SIGNAL INDICATOR */}
            <AnimatePresence>
              {isEntryPhase && isSystemReady && (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="absolute top-4 left-1/2 -translate-x-1/2 bg-emerald-500 text-black px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(16,185,129,0.5)] z-20 flex items-center gap-2"
                >
                  <Zap size={10} fill="currentColor" /> ENTRY PHASE
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex justify-between items-start mb-4 relative z-10">
              <div>
                <p className="text-[10px] text-purple-500 uppercase font-black tracking-widest mb-1">Locked Prediction</p>
                <div className="flex items-baseline gap-2">
                  <AnimatePresence mode="wait">
                    <motion.h1 
                      key={stats.prediction.digit}
                      initial={{ opacity: 0, scale: 0.5, rotateY: 180 }}
                      animate={{ 
                        opacity: 1, 
                        scale: 1, 
                        rotateY: 0,
                        filter: isHighConfidence ? "drop-shadow(0 0 15px rgba(168,85,247,0.8))" : "none"
                      }}
                      transition={{ 
                        type: "spring", 
                        stiffness: 260, 
                        damping: 20,
                        scale: {
                          repeat: isHighConfidence ? Infinity : 0,
                          duration: 1.5,
                          repeatType: "reverse"
                        }
                      }}
                      className="text-9xl font-black tracking-tighter leading-none text-white font-mono"
                    >
                      {isSystemReady ? stats.prediction.digit : '?'}
                    </motion.h1>
                  </AnimatePresence>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2 justify-end mb-1">
                    <Timer size={14} className="text-purple-400" />
                    <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Cycle Lock</p>
                </div>
                <motion.p 
                  key={stats.countdown}
                  initial={{ scale: 1.2, color: "#fff" }}
                  animate={{ scale: 1, color: stats.countdown <= 1 ? "#ef4444" : "#fff" }}
                  className="text-4xl font-black font-mono tracking-tighter"
                >
                  {stats.countdown}s
                </motion.p>
              </div>
            </div>

            <div className="mt-8 relative z-10">
              <div className="flex justify-between items-end mb-2">
                <div className="flex items-center gap-2">
                   <span className="text-[10px] text-zinc-500 uppercase font-bold">Signal Strength</span>
                </div>
                <span className={`text-xl font-black ${isHighConfidence ? 'text-purple-400' : 'text-white'}`}>
                  {isSystemReady ? stats.prediction.confidence.toFixed(1) : '0.0'}%
                </span>
              </div>
              <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: isSystemReady ? `${stats.prediction.confidence}%` : '0%' }}
                  className={`h-full ${isHighConfidence ? 'bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.8)]' : 'bg-purple-700/50'}`}
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 relative z-10">
               <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
                  <p className="text-[8px] text-zinc-500 uppercase font-black mb-1 flex items-center gap-1">
                    <Hash size={10} className="text-blue-400" /> Parity
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black text-white">{isSystemReady ? directionContext.parity : '--'}</span>
                    <span className="text-[10px] font-mono text-zinc-400">{isSystemReady ? directionContext.parityConf : '0'}%</span>
                  </div>
               </div>
               <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
                  <p className="text-[8px] text-zinc-500 uppercase font-black mb-1 flex items-center gap-1">
                    <ArrowUpDown size={10} className="text-orange-400" /> Range
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black text-white">{isSystemReady ? directionContext.range : '--'}</span>
                    <span className="text-[10px] font-mono text-zinc-400">{isSystemReady ? directionContext.rangeConf : '0'}%</span>
                  </div>
               </div>
            </div>
          </motion.div>

          {/* STATUS PANEL */}
          <div className="bg-zinc-900/50 p-6 rounded-[2rem] border border-white/5 flex flex-col gap-4">
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                   <Server size={14} className="text-zinc-400" />
                   <span className="text-[10px] text-zinc-400 uppercase font-black tracking-widest">System Health</span>
                </div>
                <div className="flex gap-1">
                  <div className={`w-1 h-3 rounded-full ${stats.systemStatus.connectionStable ? 'bg-emerald-500' : 'bg-red-500'}`} />
                  <div className={`w-1 h-3 rounded-full ${stats.systemStatus.isReady ? 'bg-emerald-500' : 'bg-zinc-700'}`} />
                  <div className={`w-1 h-3 rounded-full ${stats.systemStatus.latencyHealth === 'optimal' ? 'bg-emerald-500' : 'bg-orange-500'}`} />
                </div>
             </div>
             <div className="space-y-2">
                <div className="flex justify-between items-center">
                   <span className="text-[10px] text-zinc-500 font-bold">DATA SAMPLES</span>
                   <span className="text-[10px] font-mono text-white font-black">{stats.systemStatus.dataPoints} / {stats.windowSize}</span>
                </div>
                <Progress value={(stats.systemStatus.dataPoints / stats.windowSize) * 100} className="h-1 bg-zinc-800" />
             </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: HEATMAP */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-zinc-900/50 p-6 rounded-[2.5rem] border border-white/5 overflow-x-auto">
             <div className="flex justify-between items-center mb-6 min-w-[300px]">
                <div className="flex items-center gap-2">
                   <Binary size={16} className="text-purple-400" />
                   <span className="text-xs text-zinc-400 uppercase font-black tracking-widest">Markov Heatmap (10x10)</span>
                </div>
             </div>
             
             <div className="grid grid-cols-11 gap-1 min-w-[300px]">
                <div className="w-6 h-6" />
                {[0,1,2,3,4,5,6,7,8,9].map(i => (
                  <div key={i} className="w-full flex justify-center items-center text-[8px] font-black text-zinc-600 uppercase">{i}</div>
                ))}
                
                {[0,1,2,3,4,5,6,7,8,9].map(row => (
                  <React.Fragment key={row}>
                    <div className="w-6 h-6 flex justify-center items-center text-[8px] font-black text-zinc-600 uppercase">{row}</div>
                    {[0,1,2,3,4,5,6,7,8,9].map(col => {
                      const val = stats.markovMatrix[row][col];
                      const opacity = Math.min(1, val * 5);
                      const isHot = val > 0.15;
                      return (
                        <div 
                          key={col} 
                          className={`aspect-square w-full rounded-[2px] border border-white/5 relative group transition-colors duration-300 ${isHot ? 'bg-purple-500/40' : 'bg-purple-500/5'}`}
                          style={{ backgroundColor: `rgba(168, 85, 247, ${opacity * 0.4})` }}
                        >
                           {val > 0.2 && (
                             <div className="absolute inset-0 flex items-center justify-center text-[6px] font-bold text-white pointer-events-none">
                                {(val * 100).toFixed(0)}
                             </div>
                           )}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
             </div>
             
             <div className="mt-6 flex justify-between items-center text-[8px] text-zinc-600 font-bold uppercase tracking-widest min-w-[300px]">
                <span>Transition Probability</span>
                <span className="flex items-center gap-1"><div className="w-2 h-2 bg-purple-500 rounded-full shadow-[0_0_5px_rgba(168,85,247,0.5)]" /> Core Trend</span>
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="bg-zinc-900/50 p-5 rounded-3xl border border-white/5">
                <div className="flex items-center gap-2 mb-4">
                    <Target size={14} className="text-purple-400" />
                    <span className="text-[10px] text-zinc-500 uppercase font-black">Entropy</span>
                </div>
                <div className="flex items-end justify-between mb-2">
                    <span className="text-xl font-black text-white">{stats.entropy.toFixed(3)}</span>
                    <span className="text-[8px] text-zinc-600">BITS</span>
                </div>
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(stats.entropy / 3.32) * 100}%` }}
                      className="h-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]" 
                    />
                </div>
             </div>
             <div className="bg-zinc-900/50 p-5 rounded-3xl border border-white/5">
                <div className="flex items-center gap-2 mb-4">
                    <TrendingUp size={14} className="text-blue-400" />
                    <span className="text-[10px] text-zinc-500 uppercase font-black">Bias Index</span>
                </div>
                <div className="flex items-end justify-between mb-2">
                    <span className="text-xl font-black text-white">{(stats.biasIndex * 100).toFixed(1)}%</span>
                    <span className="text-[8px] text-zinc-600">DEVIATION</span>
                </div>
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${stats.biasIndex * 100}%` }}
                      className="h-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" 
                    />
                </div>
             </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ANALYTICS */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <div className="bg-zinc-900/50 p-6 rounded-[2.5rem] border border-white/5 flex-1">
             <div className="flex items-center gap-2 mb-6">
                <Layers size={16} className="text-orange-400" />
                <span className="text-xs text-zinc-400 uppercase font-black tracking-widest">Sequence Mining</span>
             </div>
             <div className="space-y-6">
                <div>
                   <p className="text-[9px] text-zinc-600 uppercase font-black mb-3">Recurring Bigrams</p>
                   <div className="flex flex-wrap gap-2">
                      {stats.patterns.bigrams.map(b => (
                        <div key={b} className="px-3 py-2 bg-zinc-800/50 border border-white/5 rounded-xl flex items-center gap-2 shadow-sm">
                           <span className="text-xs font-black text-white font-mono">{b[0]}</span>
                           <ChevronRight size={10} className="text-zinc-600" />
                           <span className="text-xs font-black text-orange-400 font-mono">{b[1]}</span>
                        </div>
                      ))}
                   </div>
                </div>
                <div>
                   <p className="text-[9px] text-zinc-600 uppercase font-black mb-3">Deep Trigrams</p>
                   <div className="flex flex-col gap-2">
                      {stats.patterns.trigrams.map(t => (
                        <div key={t} className="px-3 py-2 bg-zinc-800/50 border border-white/5 rounded-xl flex items-center justify-between">
                           <div className="flex items-center gap-1 font-mono">
                              <span className="text-xs text-zinc-400">{t[0]}</span>
                              <span className="text-xs text-zinc-400">{t[1]}</span>
                              <span className="text-xs text-orange-400 font-black">{t[2]}</span>
                           </div>
                           <TrendingUp size={10} className="text-zinc-700" />
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          </div>

          <div className="bg-zinc-900/50 p-5 rounded-3xl border border-white/5">
             <div className="flex items-center gap-2 mb-4">
                <Flame size={14} className="text-orange-400" />
                <span className="text-[10px] text-zinc-500 uppercase font-black">Hot Clusters</span>
             </div>
             <div className="flex gap-2">
                {stats.hotDigits.map(d => (
                  <span key={d} className="flex-1 py-2 bg-orange-500/10 border border-orange-500/20 text-orange-400 rounded-lg text-center text-xs font-black">{d}</span>
                ))}
             </div>
          </div>
        </div>
      </div>

      {/* FOOTER Z-SCORES */}
      <div className="mt-8 pt-6 border-t border-white/5 relative z-10">
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
                <Zap size={14} className="text-purple-400" />
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Digit Distribution Z-Scores</span>
            </div>
            <span className="text-[8px] text-zinc-600 font-black uppercase tracking-widest">Gaussian Normalization</span>
        </div>
        <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
            {stats.zScores.map((z, i) => (
                <div key={i} className="flex flex-col items-center">
                    <div className="w-full bg-zinc-900 rounded-lg p-2 border border-white/5 relative overflow-hidden h-12 flex items-center justify-center">
                        <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: `${Math.min(Math.abs(z) * 20, 100)}%` }}
                            className={`absolute bottom-0 w-full transition-all duration-300 ${z > 0 ? 'bg-purple-500/20' : 'bg-red-500/10'}`} 
                        />
                        <span className={`relative z-10 font-mono text-[10px] font-black ${Math.abs(z) > 1.96 ? 'text-purple-400' : 'text-zinc-500'}`}>
                            {z.toFixed(1)}
                        </span>
                    </div>
                    <span className="text-[8px] mt-1 text-zinc-700 font-bold uppercase">D-{i}</span>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default NeuralQuantPro;