import React, { useState, useEffect } from 'react';
import { Timer, ArrowRight, BookOpen, AlertCircle } from 'lucide-react';

export default function MCQSection({ mcqs = [], mode = 'coding', onComplete }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState(new Array(mcqs.length).fill(null));
  const [seconds, setSeconds] = useState(0);

  const isNonCoding = mode === 'noncoding';
  const accentText = isNonCoding ? 'text-violet-400' : 'text-indigo-400';
  const progressBg = isNonCoding ? 'bg-violet-500' : 'bg-indigo-500';
  const progressShadow = isNonCoding ? 'shadow-[0_0_8px_rgba(139,92,246,0.5)]' : 'shadow-[0_0_8px_rgba(99,102,241,0.5)]';
  const bgGlow = isNonCoding ? 'bg-violet-500/5' : 'bg-brand-500/5';
  const optionActiveBg = isNonCoding
    ? 'bg-violet-600/10 border-violet-500 text-violet-200 ring-violet-500/20'
    : 'bg-indigo-600/10 border-indigo-500 text-indigo-200 ring-indigo-500/20';
  const optionActiveBadge = isNonCoding
    ? 'bg-violet-500 border-violet-400'
    : 'bg-indigo-500 border-indigo-400';
  const submitBtnBg = isNonCoding
    ? 'bg-violet-600 hover:bg-violet-500 shadow-violet-600/10'
    : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/10';


  // Local timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQuestion = mcqs[currentIndex];
  if (!currentQuestion) return null;

  const handleOptionSelect = (optionChar) => {
    const updated = [...selectedAnswers];
    updated[currentIndex] = optionChar;
    setSelectedAnswers(updated);
  };

  const handleNext = () => {
    if (currentIndex < mcqs.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Calculate final score
      let score = 0;
      mcqs.forEach((q, idx) => {
        // q.answer is usually 'A', 'B', 'C', or 'D'.
        if (selectedAnswers[idx] === q.answer) {
          score += 1;
        }
      });
      onComplete(score);
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const currentSelection = selectedAnswers[currentIndex];
  const progressPct = ((currentIndex + 1) / mcqs.length) * 100;

  // Map option index (0-3) to letter keys (A-D)
  const optionKeys = ['A', 'B', 'C', 'D'];

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in-up">
      {/* Progress & Info Bar */}
      <div className="flex justify-between items-center mb-6 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <BookOpen className={`w-4 h-4 ${accentText}`} />
          <span className="font-semibold text-slate-300 uppercase tracking-wider font-mono">Phase 1: Conceptual Assessment</span>
        </div>
        <div className="flex items-center gap-2 bg-slate-950 border border-slate-900 rounded-xl px-4 py-2 font-mono text-xs shadow-inner">
          <span className="relative flex h-1.5 w-1.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
          </span>
          <Timer className={`w-3.5 h-3.5 ${accentText}`} />
          <span>{formatTime(seconds)}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden mb-8 border border-slate-900 shadow-inner">
        <div 
          className={`${progressBg} h-full rounded-full transition-all duration-300 ${progressShadow}`} 
          style={{ width: `${progressPct}%` }}
        ></div>
      </div>

      {/* MCQ Card */}
      <div className="glass-panel rounded-2xl p-8 border border-slate-800 shadow-2xl relative overflow-hidden mb-6">
        <div className={`absolute top-0 right-0 w-24 h-24 ${bgGlow} rounded-full filter blur-xl`}></div>
        
        <span className={`text-[10px] font-mono font-bold ${accentText} uppercase tracking-widest block mb-2`}>
          Question {currentIndex + 1} of {mcqs.length}
        </span>
        
        <h3 className="text-lg font-bold text-white mb-6 leading-relaxed">
          {currentQuestion.question}
        </h3>

        <div className="space-y-3">
          {currentQuestion.options.map((option, idx) => {
            const letter = optionKeys[idx];
            const isSelected = currentSelection === letter;
            
            return (
              <button
                key={letter}
                type="button"
                onClick={() => handleOptionSelect(letter)}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-start gap-4 outline-none hover:scale-[1.01] active:scale-[0.99] ${
                  isSelected
                    ? `${optionActiveBg} shadow-md`
                    : 'bg-slate-950/80 border-slate-850 hover:border-slate-700 hover:bg-slate-900/40 text-slate-300 hover:text-slate-100'
                }`}
              >
                <span className={`w-6 h-6 rounded-lg font-mono text-xs flex items-center justify-center shrink-0 border transition-all ${
                  isSelected
                    ? `${optionActiveBadge} text-white shadow-md font-bold`
                    : 'bg-slate-950 border-slate-800 text-slate-500'
                }`}>
                  {letter}
                </span>
                <span className="text-sm leading-relaxed">{option}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center gap-4">
        <button
          onClick={handleBack}
          disabled={currentIndex === 0}
          className={`px-5 py-3 rounded-xl border text-xs font-mono uppercase tracking-wider font-bold transition duration-150 ${
            currentIndex === 0
              ? 'text-slate-700 border-slate-950 cursor-not-allowed bg-transparent'
              : 'text-slate-400 hover:text-slate-200 border-slate-800 bg-slate-950 hover:bg-slate-900 active:scale-[0.98]'
          }`}
        >
          Previous
        </button>

        <button
          onClick={handleNext}
          disabled={!currentSelection}
          className={`py-3 px-6 rounded-xl font-mono text-xs uppercase tracking-wider font-bold shadow-lg transition duration-150 flex items-center gap-2 ${
            currentSelection
              ? `${submitBtnBg} text-white cursor-pointer hover:scale-[1.01] active:scale-[0.99] btn-glow`
              : 'bg-slate-950 text-slate-700 border border-slate-900/80 cursor-not-allowed'
          }`}
        >
          {currentIndex === mcqs.length - 1 ? (isNonCoding ? 'Submit MCQ Assessment' : 'Next: Coding Challenge') : 'Next Question'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Helpful reminder */}
      {!currentSelection && (
        <div className="mt-4 flex items-center gap-1.5 justify-center text-slate-600 text-xs">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Select an option to enable the next step</span>
        </div>
      )}
    </div>
  );
}
