import React, { useState, useEffect, useRef } from 'react';
import { Briefcase, Send, Lightbulb, ChevronRight, ChevronDown, FileText, AlertCircle } from 'lucide-react';
import { useBehaviorTracker } from '../hooks/useBehaviorTracker';
import BehaviorPanel from './BehaviorPanel';

const TARGET_MIN = 150;
const TARGET_MAX = 250;

export default function ScenarioChallenge({ coreTool, challenge, onSubmit }) {
  const [response, setResponse] = useState('');
  const [hintOpen, setHintOpen] = useState(false);
  const textareaRef = useRef(null);
  const tracker = useBehaviorTracker();

  const wordCount = response.trim() === '' ? 0 : response.trim().split(/\s+/).length;
  const progress = Math.min((wordCount / TARGET_MAX) * 100, 100);
  const isUnder = wordCount < TARGET_MIN;
  const isOver = wordCount > TARGET_MAX;
  const isGood = wordCount >= TARGET_MIN && wordCount <= TARGET_MAX;

  const progressColor = isGood
    ? 'bg-emerald-500'
    : isOver
    ? 'bg-rose-500'
    : 'bg-indigo-500';

  const wordCountColor = isGood
    ? 'text-emerald-400'
    : isOver
    ? 'text-rose-400'
    : 'text-slate-400';

  // Track textarea keystroke events for behavior analytics
  const handleKeyDown = (e) => {
    tracker.handleKeystroke(e);
  };

  const handlePaste = () => {
    tracker.handlePaste();
  };

  const handleChange = (e) => {
    const val = e.target.value;
    setResponse(val);
    tracker.handleContentChange(val);
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  useEffect(() => {
    tracker.startTracking(0);
    return () => {
      tracker.resetMetrics();
    };
  }, []);

  const handleSubmit = () => {
    const finalMetrics = tracker.stopTracking();
    onSubmit(response, finalMetrics);
  };

  if (!challenge) return null;

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6 animate-fade-in-up">

      {/* Title block */}
      <div className="flex flex-col md:flex-row justify-between md:items-center bg-slate-950/80 border border-slate-900 rounded-2xl px-6 py-5 gap-4 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-violet-400" />
            Phase 2: Professional Scenario
          </h2>
          <p className="text-slate-400 text-xs mt-0.5 font-mono">
            Tools: <span className="text-violet-300 font-semibold">{coreTool}</span>
          </p>
        </div>
        <div className="text-[10px] font-mono text-slate-500 bg-slate-950 px-3.5 py-2 rounded-xl border border-slate-900 shadow-inner">
          <span className="text-violet-400 font-bold uppercase tracking-wider">Target:</span> 150–250 words
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* Left — Scenario + Response */}
        <div className="lg:col-span-8 flex flex-col gap-5">

          {/* Scenario Card */}
          <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl space-y-5">

            {/* Context */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold text-violet-400 uppercase tracking-widest block">Scenario Context</span>
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 text-sm text-slate-300 leading-relaxed shadow-inner">
                {challenge.context}
              </div>
            </div>

            {/* Ask */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest block">Your Task</span>
              <h3 className="text-base font-bold text-white leading-snug">{challenge.ask}</h3>
            </div>

            {/* Hint */}
            {challenge.hint && (
              <div>
                <button
                  type="button"
                  onClick={() => setHintOpen(prev => !prev)}
                  className="flex items-center gap-2 text-xs font-semibold text-amber-400/80 hover:text-amber-300 transition-colors"
                >
                  <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                  <span>{hintOpen ? 'Hide Hint' : 'Show Hint'}</span>
                  {hintOpen
                    ? <ChevronDown className="w-3 h-3" />
                    : <ChevronRight className="w-3 h-3" />
                  }
                </button>
                {hintOpen && (
                  <div className="mt-2 bg-amber-500/5 border border-amber-500/20 rounded-xl px-4 py-3.5 text-xs text-amber-200/80 leading-relaxed animate-fade-in-up">
                    💡 {challenge.hint}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Response Textarea */}
          <div className="glass-panel rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
            <div className="bg-slate-900/40 border-b border-slate-950 px-4 py-3 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-2 font-bold text-slate-300">
                <span className="w-2 h-2 rounded-full bg-violet-500 inline-block animate-pulse shadow-[0_0_6px_rgba(139,92,246,0.6)]" />
                response_draft.txt
              </span>
              <span className={`font-mono text-xs font-bold transition-colors ${wordCountColor}`}>
                {wordCount} / {TARGET_MAX} words
                {isGood && ' ✓'}
                {isOver && ' — too long'}
                {isUnder && wordCount > 0 && ` — ${TARGET_MIN - wordCount} more needed`}
              </span>
            </div>

            <textarea
              ref={textareaRef}
              value={response}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              placeholder="Write your response here. Be specific, structured, and professional. Address the ask directly..."
              className="w-full bg-transparent text-slate-200 text-sm leading-relaxed p-5 outline-none resize-none placeholder-slate-700 min-h-[280px] font-sans transition focus:bg-slate-950/20"
              style={{ fontFamily: "'Inter', sans-serif" }}
            />

            {/* Word Count Progress Bar */}
            <div className="px-4 pb-4">
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900 shadow-inner">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${progressColor}`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-650 mt-1.5">
                <span>0</span>
                <span>{TARGET_MIN} min</span>
                <span>{TARGET_MAX} max</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right — Telemetry + Submit */}
        <div className="lg:col-span-4 flex flex-col gap-5">

          {/* Live Behavior Panel */}
          <div className="flex-1">
            <BehaviorPanel metrics={tracker.liveMetrics} mode="noncoding" />
          </div>

          {/* Submit Actions */}
          <div className="glass-panel rounded-2xl p-6 border border-slate-800/80 shadow-xl flex flex-col gap-3">
            <div className="flex gap-2 text-xs text-slate-500 bg-slate-950 p-3.5 rounded-xl border border-slate-900 leading-normal">
              <AlertCircle className="w-4 h-4 text-violet-400 shrink-0" />
              <span>Your response will be evaluated on clarity, domain knowledge, tool awareness, and completeness.</span>
            </div>

            {isUnder && wordCount > 0 && (
              <div className="text-[10px] text-amber-500/70 text-center font-mono">
                {TARGET_MIN - wordCount} more words recommended
              </div>
            )}

            <button
              onClick={handleSubmit}
              className="w-full bg-violet-600 hover:bg-violet-500 active:bg-violet-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-violet-600/10 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] duration-150 btn-glow text-sm font-mono uppercase tracking-wider"
            >
              <Send className="w-4 h-4" />
              Submit Response
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
