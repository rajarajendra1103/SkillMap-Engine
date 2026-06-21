import React, { useState } from 'react';
import { Calendar, CheckCircle2, ExternalLink, RefreshCw, Milestone, Video, FileText, Code, GraduationCap, Target } from 'lucide-react';

export default function RoadmapView({ roadmap = [], targetRole, mode = 'coding', onStartOver }) {
  const [checkedTasks, setCheckedTasks] = useState({});

  const toggleTask = (weekIndex, taskIndex) => {
    const key = `${weekIndex}-${taskIndex}`;
    setCheckedTasks(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const getResourceIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'video':   return <Video className="w-3.5 h-3.5" />;
      case 'article': return <FileText className="w-3.5 h-3.5" />;
      case 'course':  return <GraduationCap className="w-3.5 h-3.5" />;
      case 'project':
      default:        return <Code className="w-3.5 h-3.5" />;
    }
  };

  // Split "Day 1–2: Do the thing" into { label: "Day 1–2", body: "Do the thing" }
  const parseTaskLabel = (task) => {
    const match = task?.match(/^(Day\s[\d\u20133\u20134–\-]+):\s*(.*)/i);
    if (match) return { label: match[1], body: match[2] };
    return { label: null, body: task };
  };

  const accentColor = mode === 'noncoding' ? 'text-violet-400' : 'text-indigo-400';
  const accentBg   = mode === 'noncoding' ? 'bg-violet-500/5 border-violet-500/10' : 'bg-indigo-500/5 border-indigo-500/10';
  const nodeBorder = mode === 'noncoding' ? 'border-violet-800 shadow-[0_0_8px_rgba(139,92,246,0.2)]' : 'border-slate-800 shadow-[0_0_8px_rgba(99,102,241,0.2)]';
  const nodeText   = mode === 'noncoding' ? 'text-violet-400' : 'text-indigo-400';

  const totalTasks = roadmap.reduce((sum, week) => sum + (week.dailyTasks?.length || 0), 0);
  const completedTasks = Object.values(checkedTasks).filter(Boolean).length;
  const progressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 animate-fade-in-up">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-center bg-slate-950/80 border border-slate-900 rounded-2xl p-6 gap-4 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Calendar className={`w-5 h-5 ${accentColor}`} />
            Personalized Learning Roadmap
          </h2>
          <p className="text-slate-400 text-xs mt-0.5 font-mono">
            A week-by-week curriculum to close identified skill gaps and accelerate your path to{' '}
            <span className={`${accentColor} font-semibold`}>{targetRole || 'your target role'}</span>.
          </p>
        </div>

        {targetRole && (
          <div className={`flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-xl border font-mono uppercase tracking-wider ${accentBg} ${accentColor} w-fit shrink-0`}>
            <Target className="w-3.5 h-3.5" />
            Target: {targetRole}
          </div>
        )}
      </div>

      {/* Dynamic Progress Tracker Bar */}
      {totalTasks > 0 && (
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl flex flex-col gap-3">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-450 font-bold uppercase tracking-wider">Curriculum Roadmap Progress</span>
            <span className={`${accentColor} font-black`}>{completedTasks} / {totalTasks} Tasks ({progressPct}%)</span>
          </div>
          <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900 shadow-inner">
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${
                mode === 'noncoding' 
                  ? 'bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.5)]' 
                  : 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Vertical Timeline */}
      <div className="relative border-l border-slate-900/80 ml-4 md:ml-6 pl-6 md:pl-10 space-y-8">

        {roadmap.map((weekData, weekIdx) => (
          <div
            key={weekIdx}
            className="relative animate-fade-in-up"
            style={{ animationDelay: `${weekIdx * 120}ms`, animationFillMode: 'both' }}
          >
            {/* Timeline bullet */}
            <span className={`absolute -left-[35px] md:-left-[51px] top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-slate-950 border ring-4 ring-slate-950 text-xs font-mono font-black ${nodeText} ${nodeBorder}`}>
              {weekData.week || (weekIdx + 1)}
            </span>

            {/* Card */}
            <div className="glass-panel rounded-2xl p-6 border border-slate-800/80 shadow-lg relative overflow-hidden space-y-5 hover:border-slate-700/80 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-brand-500/5 rounded-full filter blur-xl" />

              {/* Week header */}
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-2 pb-4 border-b border-slate-900/60">
                <div>
                  <span className={`text-[10px] font-mono font-bold uppercase tracking-widest block mb-0.5 ${accentColor}`}>
                    WEEK {weekData.week || (weekIdx + 1)}
                  </span>
                  <h3 className="text-md font-extrabold text-white leading-tight">{weekData.focus}</h3>
                </div>
                <span className="text-xs font-semibold font-mono px-3 py-1 bg-slate-950 border border-slate-900 rounded-xl text-slate-400 w-fit shrink-0">
                  {weekData.skill}
                </span>
              </div>

              {/* Daily Checklist */}
              <div className="space-y-2.5">
                <span className="text-[10px] font-mono font-bold text-slate-500 block uppercase tracking-wider">Weekly Plan Checklist:</span>
                <div className="grid grid-cols-1 gap-2">
                  {weekData.dailyTasks?.map((task, taskIdx) => {
                    const isChecked = !!checkedTasks[`${weekIdx}-${taskIdx}`];
                    const { label, body } = parseTaskLabel(task);
                    return (
                      <button
                        key={taskIdx}
                        type="button"
                        onClick={() => toggleTask(weekIdx, taskIdx)}
                        className={`w-full text-left p-3.5 rounded-xl border flex items-start gap-3 transition-all duration-250 outline-none hover:scale-[1.005] ${
                          isChecked
                            ? 'bg-slate-950/20 border-slate-950 text-slate-600 shadow-inner'
                            : 'bg-slate-950/80 border-slate-900 hover:border-slate-800/80 text-slate-350 shadow-sm'
                        }`}
                      >
                        <CheckCircle2 className={`w-4.5 h-4.5 shrink-0 mt-0.5 transition ${
                          isChecked ? 'text-emerald-500 fill-emerald-500/10' : 'text-slate-700'
                        }`} />
                        <span className={`text-xs leading-relaxed ${isChecked ? 'line-through' : ''}`}>
                          {label && (
                            <span className={`font-bold mr-1.5 not-italic font-mono ${isChecked ? '' : accentColor}`}>{label}:</span>
                          )}
                          {body}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Resources & Milestone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-900/60">

                {/* Resources */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono font-bold text-slate-500 block uppercase tracking-wider">Curated Resources:</span>
                  <div className="flex flex-col gap-2">
                    {weekData.resources?.map((res, resIdx) => (
                      <a
                        key={resIdx}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-2 text-xs hover:opacity-85 transition duration-150 w-fit font-mono font-semibold ${
                          mode === 'noncoding' ? 'text-violet-400 hover:text-violet-350' : 'text-indigo-400 hover:text-indigo-355'
                        }`}
                      >
                        {getResourceIcon(res.type)}
                        <span className="underline hover:no-underline">{res.title}</span>
                        <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>

                {/* Milestone */}
                <div className={`space-y-1.5 border rounded-xl p-3.5 flex items-start gap-2.5 ${accentBg}`}>
                  <Milestone className={`w-4.5 h-4.5 shrink-0 mt-0.5 ${accentColor}`} />
                  <div>
                    <span className={`text-[10px] font-bold uppercase tracking-wider block mb-0.5 ${accentColor}`}>
                      Target Milestone
                    </span>
                    <p className="text-xs text-slate-400 italic leading-relaxed font-sans">
                      {weekData.milestone}
                    </p>
                  </div>
                </div>

              </div>
            </div>
          </div>
        ))}

      </div>

      {/* Start Over */}
      <div className="flex justify-center pt-4 pb-12">
        <button
          onClick={onStartOver}
          className="bg-slate-950 border border-slate-900 hover:border-slate-800 text-slate-350 hover:text-slate-100 font-mono text-xs uppercase tracking-wider font-bold py-3.5 px-6 rounded-xl shadow-lg hover:scale-[1.01] active:scale-[0.99] transition duration-150 flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Start New Assessment
        </button>
      </div>

    </div>
  );
}
