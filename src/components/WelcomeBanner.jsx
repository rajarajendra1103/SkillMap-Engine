import React from 'react';
import { Terminal, Code, Cpu, Sparkles, Briefcase, Zap, GitBranch, ArrowRight } from 'lucide-react';

export default function WelcomeBanner({ onSelectTrack }) {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-12 py-6 animate-fade-in-up">
      {/* Hero Header Section */}
      <div className="text-center space-y-4 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-indigo-500/10 rounded-full filter blur-3xl pointer-events-none" />
        
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-indigo-400 font-mono select-none">
          <Zap className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          <span>Next-Generation Career Diagnostic Engine</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white select-none">
          SkillMap <span className="text-indigo-400 drop-shadow-[0_0_15px_rgba(99,102,241,0.3)]">Engine</span>
        </h1>
        
        <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
          An AI-powered skill verification and professional diagnostic platform. Solve conceptual quizzes, complete real-time developer/scenario challenges, track coding behaviors, and receive custom week-by-week roadmaps.
        </p>
      </div>

      {/* Visual Workflow Steps */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 max-w-3xl mx-auto text-center font-mono text-[10px] uppercase tracking-wider text-slate-500">
        {[
          { icon: <GitBranch className="w-4 h-4" />, text: "1. Select Track" },
          { icon: <Terminal className="w-4 h-4" />, text: "2. MCQ Check" },
          { icon: <Code className="w-4 h-4" />, text: "3. Challenge" },
          { icon: <Cpu className="w-4 h-4" />, text: "4. AI Diagnostics" },
          { icon: <Sparkles className="w-4 h-4" />, text: "5. Roadmap" }
        ].map((step, idx) => (
          <div key={idx} className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950 border border-slate-900 gap-1.5 shadow-sm">
            <span className="text-indigo-400">{step.icon}</span>
            <span>{step.text}</span>
          </div>
        ))}
      </div>

      {/* Track Doors / Cards Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
        {/* Developer Door */}
        <div className="glass-panel-interactive rounded-2xl p-8 border border-slate-800 shadow-2xl relative overflow-hidden flex flex-col justify-between group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full filter blur-3xl group-hover:bg-indigo-500/10 transition-colors pointer-events-none" />
          
          <div className="space-y-5">
            <div className="flex justify-between items-start">
              <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
                <Code className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider">
                Developer Track
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-white group-hover:text-indigo-400 transition-colors">Developer Profile</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Ideal for Software Engineers, Web Developers, and Tech Architects. Test coding correctness and system design topics under telemetry observation.
              </p>
            </div>

            <ul className="space-y-2 text-xs text-slate-500 font-mono">
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 bg-indigo-400 rounded-full" />
                Browser-based Monaco IDE
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 bg-indigo-400 rounded-full" />
                Telemetry (WPM, pauses, deletes)
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 bg-indigo-400 rounded-full" />
                Static code quality assessment
              </li>
            </ul>
          </div>

          <button
            onClick={() => onSelectTrack('coding')}
            className="mt-8 w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-indigo-600/10 hover:scale-[1.01] transition-all duration-150 btn-glow"
          >
            Launch Developer Track
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Professional Door */}
        <div className="glass-panel-interactive rounded-2xl p-8 border border-slate-800 shadow-2xl relative overflow-hidden flex flex-col justify-between group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 rounded-full filter blur-3xl group-hover:bg-violet-500/10 transition-colors pointer-events-none" />
          
          <div className="space-y-5">
            <div className="flex justify-between items-start">
              <div className="p-3 bg-violet-500/10 text-violet-400 rounded-xl">
                <Briefcase className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono font-bold text-violet-400 bg-violet-500/10 border border-violet-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider">
                Professional Track
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-white group-hover:text-violet-400 transition-colors">Professional Profile</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Ideal for Product Managers, Scrum Masters, Marketing Lead, Business Analysts, and HR Leads. Solve realistic work scenarios.
              </p>
            </div>

            <ul className="space-y-2 text-xs text-slate-500 font-mono">
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 bg-violet-400 rounded-full" />
                Situational work scenarios
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 bg-violet-400 rounded-full" />
                Written flow & revision metrics
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 bg-violet-400 rounded-full" />
                Qualitative response review
              </li>
            </ul>
          </div>

          <button
            onClick={() => onSelectTrack('noncoding')}
            className="mt-8 w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 active:bg-violet-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-violet-600/10 hover:scale-[1.01] transition-all duration-150 btn-glow"
          >
            Launch Professional Track
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
