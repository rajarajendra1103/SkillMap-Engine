import React, { useState, useEffect } from 'react';
import { Terminal, Cpu, Sparkles, Activity, ShieldAlert } from 'lucide-react';

const STEPS_BY_TYPE = {
  generation: [
    "Initializing assessment configuration parameters...",
    "Verifying track specifications...",
    "Connecting to Amazon Nova inference gateway...",
    "Generating topic-tailored multiple-choice questions...",
    "Creating realistic practical challenges...",
    "Configuring workspace template files...",
    "Finalizing quiz modules..."
  ],
  analysis: [
    "Acquiring telemetry payload from session tracker...",
    "De-serializing typing speed & cognitive pause metrics...",
    "Measuring keyboard edit events (backspaces & deletes)...",
    "Validating solution syntax and parsing structure...",
    "Forwarding data package to Amazon Nova LLM pipeline...",
    "Awaiting career suitability index rating...",
    "Compiling diagnostics and skill gap prioritization matrix..."
  ],
  roadmap: [
    "Analyzing recommended career profile metrics...",
    "Extracting prioritized skill gap markers...",
    "Calculating optimal learning sequence...",
    "Mapping curated study resources to milestones...",
    "Formulating week-by-week competency targets...",
    "Creating detailed daily practical training tasks...",
    "Assembling personalized curriculum roadmap..."
  ]
};

export default function AILoader({ mode = 'coding', type = 'analysis', title, subtitle }) {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const steps = STEPS_BY_TYPE[type] || STEPS_BY_TYPE.analysis;

  useEffect(() => {
    setCurrentStepIdx(0);
    const interval = setInterval(() => {
      setCurrentStepIdx((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1100);
    return () => clearInterval(interval);
  }, [type, steps]);

  const isNonCoding = mode === 'noncoding';
  
  // Theme Colors
  const accentColor   = isNonCoding ? 'text-violet-400' : 'text-indigo-400';
  const accentBorder  = isNonCoding ? 'border-violet-500/20' : 'border-indigo-500/20';
  const accentBg      = isNonCoding ? 'bg-violet-500/10' : 'bg-indigo-500/10';
  const glowShadow    = isNonCoding ? 'shadow-[0_0_20px_rgba(139,92,246,0.15)]' : 'shadow-[0_0_20px_rgba(99,102,241,0.15)]';
  const progressBg    = isNonCoding ? 'bg-violet-500' : 'bg-indigo-500';

  return (
    <div className="w-full max-w-xl mx-auto py-12 px-4 animate-fade-in-up">
      <div className={`glass-panel rounded-2xl p-8 border border-slate-900 shadow-2xl relative overflow-hidden ${glowShadow}`}>
        {/* Decorative Grid Overlays */}
        <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
        <div className={`absolute top-0 right-0 w-32 h-32 ${accentBg} rounded-full filter blur-3xl pointer-events-none opacity-40`} />

        {/* AI Scanner Animation */}
        <div className="relative flex flex-col items-center justify-center mb-8">
          <div className="relative w-24 h-24 flex items-center justify-center">
            {/* Outer concentric rings */}
            <div className={`absolute inset-0 border border-dashed rounded-full animate-spin [animation-duration:15s] ${accentBorder}`} />
            <div className={`absolute inset-2 border border-dotted rounded-full animate-spin [animation-duration:10s] reverse ${accentBorder}`} />
            <div className={`absolute inset-4 border border-slate-800 rounded-full`} />
            
            {/* Pulse Core */}
            <div className={`relative w-10 h-10 rounded-xl ${accentBg} border ${accentBorder} flex items-center justify-center animate-pulse`}>
              <Cpu className={`w-5 h-5 ${accentColor}`} />
            </div>
            
            {/* Radar scanner sweep line */}
            <div className={`absolute top-0 bottom-0 left-1/2 w-0.5 origin-bottom rotate-0 animate-spin [animation-duration:3s] ${isNonCoding ? 'bg-gradient-to-t from-violet-500/0 to-violet-500' : 'bg-gradient-to-t from-indigo-500/0 to-indigo-500'}`} style={{ transformOrigin: '50% 50%' }} />
          </div>
        </div>

        {/* Text Headers */}
        <div className="text-center space-y-2 mb-8 relative z-10">
          <h3 className="text-lg font-bold tracking-tight text-white uppercase font-mono">{title || "Processing Diagnostics"}</h3>
          <p className="text-slate-400 text-xs leading-relaxed max-w-sm mx-auto">
            {subtitle || "Awaiting AWS Bedrock model evaluation. Standby for skill compilation..."}
          </p>
        </div>

        {/* Diagnostic Terminal Logs */}
        <div className="bg-slate-950 border border-slate-900/80 rounded-xl p-4.5 font-mono text-[10px] text-slate-500 space-y-2 text-left shadow-inner relative z-10">
          {steps.slice(0, currentStepIdx).map((step, idx) => (
            <div key={idx} className="text-slate-400 flex items-start gap-2 animate-fade-in-up">
              <span className="text-emerald-500 font-bold shrink-0">[DONE]</span>
              <span>{step}</span>
            </div>
          ))}
          <div className={`${accentColor} animate-pulse flex items-start gap-2`}>
            <span className="animate-spin shrink-0">⌛</span>
            <span>{steps[currentStepIdx]}</span>
          </div>
        </div>

        {/* Telemetry Status Bar */}
        <div className="mt-6 border-t border-slate-900/60 pt-4 flex justify-between items-center text-[9px] font-mono uppercase tracking-wider text-slate-500 relative z-10">
          <div className="flex items-center gap-1.5">
            <Activity className={`w-3.5 h-3.5 ${accentColor} animate-pulse`} />
            <span>Telemetry: Live</span>
          </div>
          <div className="flex items-center gap-1">
            <span>LLM Gateway: Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
