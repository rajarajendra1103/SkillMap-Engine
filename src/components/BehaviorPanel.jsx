import React from 'react';
import { Timer, Keyboard, Play, HelpCircle, Copy, AlertTriangle } from 'lucide-react';

export default function BehaviorPanel({ metrics, mode = 'coding' }) {
  const isNonCoding = mode === 'noncoding';
  const accentText = isNonCoding ? 'text-violet-400' : 'text-indigo-400';
  const statusColor = isNonCoding ? 'text-violet-400/80' : 'text-indigo-400/80';

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const {
    elapsedTime = 0,
    typingSpeed = 0,
    pauseCount = 0,
    backspaceCount = 0,
    deleteCount = 0,
    copyPasteAttempts = 0,
    timeBeforeFirstEntry = 0,
    codeCompletionTime = 0
  } = metrics;

  // Compute total keyboard corrections
  const corrections = backspaceCount + deleteCount;

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-2xl h-full flex flex-col relative overflow-hidden">
      {/* Title */}
      <div className="flex items-center gap-2 pb-4 border-b border-slate-800/80 mb-6">
        <Keyboard className={`w-5 h-5 ${accentText}`} />
        <h3 className="text-md font-bold text-white tracking-wide">Live Behavioral Telemetry</h3>
      </div>
 
      {/* Grid of stats */}
      <div className="grid grid-cols-2 gap-4 flex-1">
        {/* Timer */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex justify-between items-center text-slate-500 mb-1">
            <span className="text-xs uppercase tracking-wider font-semibold">Total Time</span>
            <Timer className="w-4 h-4 text-slate-400" />
          </div>
          <div className={`text-2xl font-mono font-bold ${accentText} transition-all duration-300`}>
            {formatTime(elapsedTime)}
          </div>
        </div>

        {/* WPM */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex justify-between items-center text-slate-500 mb-1">
            <span className="text-xs uppercase tracking-wider font-semibold">Typing Speed</span>
            <Keyboard className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-mono font-bold text-emerald-400">{typingSpeed}</span>
            <span className="text-xs text-slate-500 font-mono">WPM</span>
          </div>
        </div>

        {/* Cognitive Pauses */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex justify-between items-center text-slate-500 mb-1">
            <span className="text-xs uppercase tracking-wider font-semibold">Cognitive Pauses</span>
            <Play className="w-4 h-4 text-slate-400 transform rotate-90" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-mono font-bold text-amber-400">{pauseCount}</span>
            <span className="text-xs text-slate-500 font-semibold">&gt; 3s</span>
          </div>
        </div>

        {/* Keyboard Corrections */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex justify-between items-center text-slate-500 mb-1">
            <span className="text-xs uppercase tracking-wider font-semibold">Refactor Edits</span>
            <HelpCircle className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-mono font-bold text-rose-400">{corrections}</span>
            <span className="text-xs text-slate-500 font-semibold">keys</span>
          </div>
          <div className="text-[10px] text-slate-600 font-mono mt-1 flex gap-2">
            <span>BS: {backspaceCount}</span>
            <span>DEL: {deleteCount}</span>
          </div>
        </div>

        {/* Copy Paste */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between col-span-2">
          <div className="flex justify-between items-center text-slate-500 mb-1">
            <span className="text-xs uppercase tracking-wider font-semibold">Clipboard Paste Attempts</span>
            <Copy className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-center justify-between">
            <span className={`text-2xl font-mono font-bold ${copyPasteAttempts > 2 ? 'text-rose-400' : 'text-slate-200'}`}>
              {copyPasteAttempts}
            </span>
            {copyPasteAttempts > 2 && (
              <div className="flex items-center gap-1.5 text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-lg text-xs font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" />
                High Activity
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Terminal log style Footer */}
      <div className="mt-6 bg-slate-950/80 rounded-xl p-4 border border-slate-900 font-mono text-[11px] text-slate-500 space-y-1.5">
        <div className="flex justify-between">
          <span>&gt; INITIALIZATION_DELAY:</span>
          <span className="text-slate-400">{timeBeforeFirstEntry}s</span>
        </div>
        <div className="flex justify-between">
          <span>&gt; {isNonCoding ? 'ACTIVE_WRITING_TIME:' : 'ACTIVE_CODING_TIME:'}</span>
          <span className="text-slate-400">{codeCompletionTime}s</span>
        </div>
        <div className={`flex justify-between pt-1 border-t border-slate-900 ${statusColor}`}>
          <span>&gt; STATUS:</span>
          <span className="animate-pulse">TRACKING_ACTIVE</span>
        </div>
      </div>
    </div>
  );
}
