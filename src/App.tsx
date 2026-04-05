import NeuralQuantPro from "@/components/NeuralQuantPro";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster } from "@/components/ui/sonner";
import { Server, Zap, ShieldCheck, Globe, Info } from "lucide-react";

function App() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center relative overflow-x-hidden font-sans p-4 md:p-8">
      {/* BACKGROUND IMAGE WITH OVERLAY */}
      <div className="fixed inset-0 z-0">
        <img 
          src="https://storage.googleapis.com/dala-prod-public-storage/generated-images/ff4dacc8-0200-44dc-979d-1ae0f6ef8674/neural-bg-15a" 
          alt="Neural Background"
          className="w-full h-full object-cover opacity-20 scale-110 blur-[2px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black via-black/90 to-black" />
      </div>

      {/* TOP DEPLOYMENT GUIDANCE */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-7xl relative z-10 mb-8 flex flex-col md:flex-row items-center justify-between gap-4 bg-zinc-900/40 backdrop-blur-md border border-white/5 p-4 rounded-3xl"
      >
        <div className="flex items-center gap-4">
          <div className="p-2 bg-blue-500/10 rounded-xl border border-blue-500/20">
            <Server size={18} className="text-blue-400" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest">Deployment Strategy</p>
            <p className="text-xs text-white font-bold">Latency Optimization: London/Singapore VPS Recommended</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 opacity-60 hover:opacity-100 transition-opacity cursor-help group relative">
            <Globe size={14} className="text-zinc-400" />
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Deriv DC Sync</span>
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-64 p-3 bg-zinc-900 border border-white/10 rounded-xl text-[10px] text-zinc-400 hidden group-hover:block z-50">
              Run this application on a VPS located in London (AWS eu-west-2) or Singapore (AWS ap-southeast-1) to reduce execution lag by up to 200ms.
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span className="text-[10px] text-emerald-400 font-black uppercase tracking-wider">Secure Protocol V3</span>
          </div>
        </div>
      </motion.div>

      {/* MAIN CONTENT */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-full relative z-10 flex flex-col items-center"
      >
        <NeuralQuantPro />
      </motion.div>

      {/* VERIFICATION & PRE-INSTALLATION NOTICE */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="w-full max-w-7xl relative z-10 mt-12 grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <div className="bg-zinc-900/30 p-6 rounded-[2rem] border border-white/5">
           <div className="flex items-center gap-2 mb-3">
              <Zap size={16} className="text-purple-400" />
              <h4 className="text-xs font-black uppercase tracking-widest">Prediction Stability</h4>
           </div>
           <p className="text-[10px] text-zinc-500 leading-relaxed font-medium uppercase tracking-tighter">
             Logic is locked at T-5s. The ensemble captures the highest probability state and maintains it throughout the countdown for precise entry matching.
           </p>
        </div>
        <div className="bg-zinc-900/30 p-6 rounded-[2rem] border border-white/5">
           <div className="flex items-center gap-2 mb-3">
              <Info size={16} className="text-blue-400" />
              <h4 className="text-xs font-black uppercase tracking-widest">Pre-Run Check</h4>
           </div>
           <p className="text-[10px] text-zinc-500 leading-relaxed font-medium uppercase tracking-tighter">
             The engine requires 50 data points to achieve statistical significance. Ensure the status indicator shows 'READY' before executing trades.
           </p>
        </div>
        <div className="bg-zinc-900/30 p-6 rounded-[2rem] border border-white/5">
           <div className="flex items-center gap-2 mb-3">
              <Globe size={16} className="text-emerald-400" />
              <h4 className="text-xs font-black uppercase tracking-widest">Network Health</h4>
           </div>
           <p className="text-[10px] text-zinc-500 leading-relaxed font-medium uppercase tracking-tighter">
             Low latency is critical. Home Wi-Fi (~300ms) may cause tick-desync. Use a high-speed fiber connection or a nearby cloud instance.
           </p>
        </div>
      </motion.div>

      {/* DECORATIVE FOOTER */}
      <div className="mt-12 mb-8 text-center relative z-10">
        <p className="text-[10px] text-zinc-700 font-black uppercase tracking-[0.5em] mb-4 opacity-50">Automated Quant Analysis Framework // System 0x82A</p>
        <div className="flex items-center justify-center gap-8 opacity-20">
            <div className="w-24 h-[1px] bg-gradient-to-r from-transparent to-zinc-500" />
            <div className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
            <div className="w-24 h-[1px] bg-gradient-to-l from-transparent to-zinc-500" />
        </div>
      </div>

      <Toaster position="bottom-right" theme="dark" closeButton richColors />
    </div>
  );
}

export default App;