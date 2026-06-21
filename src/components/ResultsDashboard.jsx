import React, { useState } from 'react';
import { Award, CheckCircle, TrendingUp, AlertTriangle, ShieldCheck, Copy, Sparkles, Check } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

export default function ResultsDashboard({
  mode = 'coding',
  jobRole,
  confidence,
  behaviorInsights,
  answerQualitySummary,
  skillGaps = [],
  mcqScore,
  metrics,
  onRoadmap,
  loadingRoadmap
}) {
  const [copied, setCopied] = useState(false);

  // SVG Progress circle values
  const radius = 54;
  const stroke = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (confidence / 100) * circumference;

  // Recharts benchmark comparison data
  const chartData = [
    {
      name: 'WPM Speed',
      Candidate: metrics.typingSpeed,
      Benchmark: 40,
    },
    {
      name: 'Pauses (>3s)',
      Candidate: metrics.pauseDurations ? metrics.pauseDurations.length : 0,
      Benchmark: 5,
    },
    {
      name: 'Refactor Edits',
      Candidate: (metrics.backspaceCount || 0) + (metrics.deleteCount || 0),
      Benchmark: 15,
    },
    {
      name: 'Copy Pastes',
      Candidate: metrics.copyPasteAttempts || 0,
      Benchmark: 1,
    }
  ];

  // Clipboard copy function
  const handleCopyResults = () => {
    const gapsText = skillGaps
      .map(g => `- [${g.priority}] ${g.skill}: ${g.reason}`)
      .join('\n');

    const label = mode === 'noncoding' ? 'Tools' : 'Language & Subject';
    const subject = mode === 'noncoding'
      ? `${metrics.coreTool || 'Professional Tools'}`
      : `${metrics.language || 'Code Challenge'}`;

    const summaryText = `SkillMap Engine Assessment Profile
-----------------------------
${label}: ${subject}
MCQ Score: ${mcqScore}/4
Assessed Role: ${jobRole}
Confidence Level: ${confidence}%

Behavior Insights:
${behaviorInsights}

${mode === 'noncoding' ? 'Response Review' : 'Code Review'} Summary:
${answerQualitySummary}

Identified Skill Gaps:
${gapsText}`;

    navigator.clipboard.writeText(summaryText)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(err => console.error('Failed to copy text: ', err));
  };

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6 animate-fade-in-up">
      
      {/* Top Banner / Hero Dashboard header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-950/80 border border-slate-900 rounded-2xl p-6 gap-4 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Award className={`w-5 h-5 ${mode === 'noncoding' ? 'text-violet-400' : 'text-indigo-400'}`} />
            Candidate Assessment Profile
          </h2>
          <p className="text-slate-400 text-xs mt-0.5 font-mono">
            Static analysis and behavior telemetry compilation completed successfully.
          </p>
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          <button
            onClick={handleCopyResults}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 rounded-xl text-xs font-semibold text-slate-300 hover:text-slate-100 transition duration-150 shadow-inner font-mono uppercase tracking-wider"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Copied Profile!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Summary
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Grid: Job Card & Charts */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Recommended Role Card (Left / Span 5) */}
        <div className="md:col-span-5 flex flex-col gap-6">
          
          {/* Job Recommendation */}
          <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl flex flex-col items-center justify-center text-center relative overflow-hidden flex-1 py-10">
            {/* Ambient Background glows */}
            <div className={`absolute -top-12 -right-12 w-32 h-32 ${mode === 'noncoding' ? 'bg-violet-500/10' : 'bg-indigo-500/10'} rounded-full filter blur-2xl pointer-events-none`}></div>
            
            <span className={`text-[10px] font-mono font-bold ${mode === 'noncoding' ? 'text-violet-400' : 'text-indigo-400'} uppercase tracking-widest block mb-4`}>RECOMMENDED TARGET ROLE</span>
            
            {/* Radial progress ring */}
            <div className="relative w-36 h-36 flex items-center justify-center mb-6">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                {/* Background Ring */}
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  className="text-slate-950"
                  strokeWidth={stroke}
                  stroke="currentColor"
                  fill="transparent"
                />
                {/* Active Progress Ring */}
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  className={`${mode === 'noncoding' ? 'text-violet-500' : 'text-indigo-500'} transition-all duration-1000 ease-out`}
                  strokeWidth={stroke}
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="transparent"
                  style={{ filter: mode === 'noncoding' ? 'drop-shadow(0 0 8px rgba(139,92,246,0.6))' : 'drop-shadow(0 0 8px rgba(99,102,241,0.6))' }}
                />
              </svg>
              {/* Inner score label */}
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-3xl font-mono font-black text-white">{confidence}%</span>
                <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold font-mono">Match Score</span>
              </div>
            </div>

            <h3 className="text-2xl font-extrabold text-white tracking-tight px-4 leading-snug mb-2">
              {jobRole}
            </h3>
            
            <div className="bg-slate-950 border border-slate-900 rounded-xl px-4 py-2 text-slate-400 text-xs font-semibold font-mono flex items-center gap-1.5 mb-6 shadow-inner animate-pulse">
              <CheckCircle className={`w-3.5 h-3.5 ${mode === 'noncoding' ? 'text-violet-400' : 'text-indigo-400'}`} />
              MCQ Score: <span className="text-white font-bold">{mcqScore}/4</span>
            </div>

            <div className="text-xs text-slate-400 leading-relaxed px-4 border-t border-slate-900 pt-4 w-full">
              {behaviorInsights}
            </div>
          </div>
        </div>

        {/* Behavior Chart / Response Quality — Mode aware */}
        <div className="md:col-span-7 flex flex-col">
          <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl flex-1 flex flex-col">

            {mode === 'noncoding' ? (
              // Professional mode: Response Quality Signals
              <>
                <span className="text-[10px] font-mono font-bold text-violet-400 uppercase tracking-widest block mb-1">RESPONSE QUALITY SIGNALS</span>
                <h3 className="text-md font-bold text-slate-200 mb-6 font-mono">Professional Assessment Indicators</h3>
                <div className="grid grid-cols-1 gap-3 flex-1">
                  {[
                    {
                      label: 'Word Count',
                      value: metrics.submissions?.[0]?.code?.trim().split(/\s+/).filter(Boolean).length || '—',
                      sub: 'Target: 150–250 words',
                      color: 'text-violet-400'
                    },
                    {
                      label: 'Active Writing Time',
                      value: `${metrics.codeCompletionTime || 0}s`,
                      sub: 'From first keystroke to submit',
                      color: 'text-indigo-400'
                    },
                    {
                      label: 'Revision Count',
                      value: (metrics.backspaceCount || 0) + (metrics.deleteCount || 0),
                      sub: 'Backspace + delete edits',
                      color: 'text-amber-400'
                    },
                    {
                      label: 'Copy-Paste Detected',
                      value: metrics.copyPasteAttempts > 0 ? `${metrics.copyPasteAttempts}x` : 'None',
                      sub: metrics.copyPasteAttempts > 0 ? 'Flagged for review' : 'Original writing confirmed',
                      color: metrics.copyPasteAttempts > 0 ? 'text-rose-400' : 'text-emerald-400'
                    },
                    {
                      label: 'MCQ Performance',
                      value: `${mcqScore}/4`,
                      sub: 'Scenario-based conceptual score',
                      color: mcqScore >= 3 ? 'text-emerald-400' : mcqScore >= 2 ? 'text-amber-400' : 'text-rose-400'
                    }
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between bg-slate-950/60 border border-slate-900 rounded-xl px-4 py-3 shadow-inner">
                      <div>
                        <div className="text-xs font-semibold text-slate-350">{item.label}</div>
                        <div className="text-[10px] text-slate-550 font-mono">{item.sub}</div>
                      </div>
                      <span className={`text-lg font-mono font-black ${item.color}`}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              // Developer mode: Telemetry Bar Chart
              <>
                <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest block mb-1">TELEMETRY BENCHMARK COMPARISON</span>
                <h3 className="text-md font-bold text-slate-200 mb-6 font-mono">Coding Style vs. Typical Industry Norms</h3>
                <div className="flex-1 w-full min-h-[250px] font-mono text-[10px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="candidateGlow" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#818cf8" stopOpacity={0.9}/>
                          <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.6}/>
                        </linearGradient>
                        <linearGradient id="benchmarkGlow" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="rgba(99, 102, 241, 0.25)"/>
                          <stop offset="100%" stopColor="rgba(99, 102, 241, 0.05)"/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                      <XAxis dataKey="name" stroke="#64748b" tickLine={false} />
                      <YAxis stroke="#64748b" tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(9, 13, 22, 0.95)',
                          border: '1px solid rgba(255,255,255,0.08)',
                          borderRadius: '12px',
                          color: '#f8fafc',
                          fontSize: '11px',
                          fontFamily: 'monospace'
                        }}
                        cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                      <Bar dataKey="Candidate" fill="url(#candidateGlow)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Benchmark" fill="url(#benchmarkGlow)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}

          </div>
        </div>

      </div>

      {/* Code Quality & Skill Gaps */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Code Quality Summary (Span 6) */}
        <div className="md:col-span-6 flex flex-col">
          <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl flex-1 relative overflow-hidden flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest block mb-0.5">
                  {mode === 'noncoding' ? 'WRITTEN RESPONSE REVIEW' : 'STATIC CODE REVIEW'}
                </span>
                <h3 className="text-md font-bold text-white flex items-center gap-1.5 font-mono">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  {mode === 'noncoding' ? 'Response Quality Summary' : 'Implementation Summary'}
                </h3>
              </div>
              
              <p className="text-sm text-slate-300 leading-relaxed font-sans">
                {answerQualitySummary}
              </p>
            </div>

            <div className="border-t border-slate-900 pt-6 mt-6 flex items-center gap-4">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-900 shrink-0 shadow-inner">
                <TrendingUp className={`w-5 h-5 ${mode === 'noncoding' ? 'text-violet-400' : 'text-indigo-400'} animate-pulse`} />
              </div>
              <div className="text-xs text-slate-400 leading-normal font-sans">
                Based on typing speed gaps, corrections, and structure, we identified key areas where structural refactoring could boost your efficiency.
              </div>
            </div>
          </div>
        </div>

        {/* Skill Gaps (Span 6) */}
        <div className="md:col-span-6 flex flex-col">
          <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl flex-1 flex flex-col gap-4">
            <div>
              <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest block mb-0.5">SKILL GAP MATRIX</span>
              <h3 className="text-md font-bold text-white flex items-center gap-1.5 font-mono">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Focus Recommendations
              </h3>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto max-h-[300px] pr-1">
              {skillGaps.map((gap, index) => {
                const isHigh = gap.priority === 'High';
                const isMedium = gap.priority === 'Medium';
                
                return (
                  <div key={index} className="p-4 bg-slate-950/60 border border-slate-900 rounded-xl space-y-1.5 hover:border-slate-800 transition shadow-inner">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-200">{gap.skill}</span>
                      <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                        isHigh 
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
                          : isMedium 
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {gap.priority} Priority
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-normal">
                      {gap.reason}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      {/* Next Step Action Button */}
      <div className="flex justify-center pt-4">
        <button
          onClick={onRoadmap}
          disabled={loadingRoadmap}
          className={`w-full text-white font-mono font-bold py-4 px-8 rounded-xl shadow-xl hover:scale-[1.01] active:scale-[0.99] transition duration-150 flex items-center justify-center gap-2 text-sm uppercase tracking-wider btn-glow ${
            mode === 'noncoding'
              ? 'bg-violet-600 hover:bg-violet-500 active:bg-violet-700 shadow-violet-600/20'
              : 'bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 shadow-indigo-600/10'
          }`}
        >
          {loadingRoadmap ? (
            <>
              <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              Compiling Roadmap...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              {mode === 'noncoding' ? 'Build My Professional Skill Roadmap' : 'Build My Custom Learning Roadmap'}
            </>
          )}
        </button>
      </div>

    </div>
  );
}
