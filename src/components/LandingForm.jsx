import React, { useState } from 'react';
import { Terminal, Code, Cpu, Sparkles, Briefcase, Wrench, BookOpen } from 'lucide-react';
import { generateQuiz } from '../api/client';
import AILoader from './AILoader';

// --- CODING MODE DATA ---
const LANGUAGES = ['JavaScript', 'TypeScript', 'Python', 'Go', 'Rust', 'C++', 'Java'];

const SUGGESTED_TOPICS = {
  JavaScript: ['Async/Await', 'Closures & Scope', 'Event Loop', 'Promises & Generators'],
  TypeScript: ['Generics', 'Utility Types', 'Mapped Types', 'Union & Intersection Types'],
  Python: ['Decorators', 'Generators & Iterators', 'List Comprehensions', 'Context Managers'],
  Go: ['Goroutines & Channels', 'Interfaces', 'Error Handling', 'Structs & Pointers'],
  Rust: ['Ownership & Borrowing', 'Lifetimes', 'Traits & Generics', 'Pattern Matching'],
  'C++': ['Smart Pointers', 'Templates', 'Memory Management', 'STL Containers'],
  Java: ['Streams API', 'Concurrency', 'Generics', 'Garbage Collection']
};

// --- PROFESSIONAL MODE DATA ---
const SUGGESTED_TOOLS = [
  'Jira', 'Asana', 'Monday.com', 'Trello',
  'Excel', 'Power BI', 'Tableau', 'Google Sheets',
  'Workday', 'BambooHR', 'Greenhouse',
  'HubSpot', 'Salesforce', 'Google Analytics', 'Mailchimp',
  'ServiceNow', 'Zendesk',
  'QuickBooks', 'Xero', 'NetSuite'
];

export default function LandingForm({ initialMode = 'coding', onQuizReady }) {
  const [mode, setMode] = useState(initialMode); // 'coding' | 'noncoding'

  React.useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // Coding state
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [topics, setTopics] = useState([]);
  const [topicInput, setTopicInput] = useState('');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = topicInput.trim().replace(/,$/, '');
      if (val && !topics.includes(val)) {
        setTopics([...topics, val]);
      }
      setTopicInput('');
    }
  };

  const handleBlur = () => {
    const val = topicInput.trim().replace(/,$/, '');
    if (val && !topics.includes(val)) {
      setTopics([...topics, val]);
    }
    setTopicInput('');
  };

  const removeTopic = (indexToRemove) => {
    setTopics(topics.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSuggestedClick = (s) => {
    if (topics.includes(s)) {
      setTopics(topics.filter(t => t !== s));
    } else {
      setTopics([...topics, s]);
    }
  };


  // Professional state
  const [coreTools, setCoreTools] = useState([]);
  const [coreToolInput, setCoreToolInput] = useState('');
  const [toolSearchQuery, setToolSearchQuery] = useState('');

  const handleSuggestedToolKeyDown = (e, index, listLength) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = (index + 1) % listLength;
      document.getElementById(`tool-tag-${nextIndex}`)?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = (index - 1 + listLength) % listLength;
      document.getElementById(`tool-tag-${prevIndex}`)?.focus();
    }
  };

  const handleSuggestedTopicKeyDown = (e, index, listLength) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = (index + 1) % listLength;
      document.getElementById(`topic-tag-${nextIndex}`)?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = (index - 1 + listLength) % listLength;
      document.getElementById(`topic-tag-${prevIndex}`)?.focus();
    }
  };

  const filteredTools = SUGGESTED_TOOLS.filter(t =>
    t.toLowerCase().includes(toolSearchQuery.toLowerCase())
  );

  const handleCoreToolKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = coreToolInput.trim().replace(/,$/, '');
      if (val && !coreTools.includes(val)) {
        setCoreTools([...coreTools, val]);
      }
      setCoreToolInput('');
    }
  };

  const handleCoreToolBlur = () => {
    const val = coreToolInput.trim().replace(/,$/, '');
    if (val && !coreTools.includes(val)) {
      setCoreTools([...coreTools, val]);
    }
    setCoreToolInput('');
  };

  const removeCoreTool = (indexToRemove) => {
    setCoreTools(coreTools.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSuggestedToolClick = (t) => {
    if (coreTools.includes(t)) {
      setCoreTools(coreTools.filter(x => x !== t));
    } else {
      setCoreTools([...coreTools, t]);
    }
  };


  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleModeSwitch = (newMode) => {
    setMode(newMode);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (mode === 'noncoding' && coreTools.length === 0) {
      setError('Please specify at least one Core Tool to proceed.');
      return;
    }

    setLoading(true);
    try {
      const topicString = topics.join(', ');
      const coreToolsString = coreTools.join(', ');
      const params = mode === 'coding'
        ? { language, topic: topicString }
        : { coreTool: coreToolsString };

      const data = await generateQuiz(params);

      onQuizReady({
        mode,
        language: mode === 'coding' ? language : '',
        topic: mode === 'coding' ? topicString : '',
        coreTool: mode === 'noncoding' ? coreToolsString : '',
        domain: '',
        expertise: '',
        ...data
      });
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred while generating your challenge. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadingLabel = mode === 'coding'
    ? `Generating 4 MCQs and 1 coding challenge for ${language} · "${topics.join(', ')}"`
    : `Generating scenario assessment using ${coreTools.join(', ')}`;



  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in-up">
      <div className="glass-panel rounded-2xl p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-brand-500/10 rounded-full filter blur-xl" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-500/10 rounded-full filter blur-xl" />

        {loading ? (
          <AILoader
            mode={mode}
            type="generation"
            title="Assembling Assessment Modules"
            subtitle={loadingLabel}
          />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Header */}
            <div className="space-y-2 text-center pb-4 border-b border-slate-900">
              <div className={`inline-flex items-center justify-center p-3 rounded-xl mb-2 ${mode === 'noncoding' ? 'bg-violet-500/10 text-violet-400' : 'bg-indigo-500/10 text-indigo-400'}`}>
                {mode === 'noncoding' ? <Briefcase className="w-6 h-6" /> : <Code className="w-6 h-6" />}
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Configure Assessment</h2>
              <p className="text-slate-400 text-xs">
                Select your parameters. SkillMap Engine will generate a customized set of conceptual and practical challenges.
              </p>
            </div>

            {/* Mode Toggle */}
            <div className="flex gap-2 p-1.5 bg-slate-950 rounded-xl border border-slate-900">
              <button
                type="button"
                onClick={() => handleModeSwitch('coding')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-300 font-bold ${
                  mode === 'coding'
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Code className="w-3.5 h-3.5" />
                Developer Track
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('noncoding')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-300 font-bold ${
                  mode === 'noncoding'
                    ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/20'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                Professional Track
              </button>
            </div>

            {/* Error */}
            {error && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-300 text-xs flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* ── CODING MODE FIELDS ── */}
            {mode === 'coding' && (
              <>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">Programming Language</label>
                  <div className="relative">
                    <select
                      value={language}
                      onChange={(e) => { setLanguage(e.target.value); setTopics([]); }}
                      className="w-full bg-slate-950/85 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-3 text-slate-200 text-sm font-medium transition appearance-none cursor-pointer outline-none shadow-inner"
                    >
                      {LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                      <Code className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">Topics or Concepts</label>
                  
                  {/* Active topic tags */}
                  {topics.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pb-1.5">
                      {topics.map((t, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold animate-fade-in-up">
                          {t}
                          <button
                            type="button"
                            onClick={() => removeTopic(idx)}
                            className="hover:text-white shrink-0 text-indigo-400/80 focus:outline-none text-xs font-bold leading-none"
                          >
                            &times;
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="relative">
                    <input
                      type="text"
                      placeholder={topics.length === 0 ? "e.g. Memory Leak, Recursion, Async Flow" : "Add another topic..."}
                      value={topicInput}
                      onChange={(e) => setTopicInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onBlur={handleBlur}
                      className="w-full bg-slate-950/85 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-3 text-slate-200 text-sm placeholder-slate-700 outline-none transition font-medium shadow-inner"
                    />
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                      <Cpu className="w-4 h-4" />
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-600 block font-mono">Press Enter or comma to add a topic</span>
                </div>

                <div className="space-y-2 pt-1">
                  <span className="text-[10px] text-slate-500 font-semibold block uppercase tracking-wider">Suggested Topics:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_TOPICS[language].map((s, index) => {
                      const isSelected = topics.includes(s);
                      const listLength = SUGGESTED_TOPICS[language].length;
                      return (
                        <button
                          key={s}
                          id={`topic-tag-${index}`}
                          type="button"
                          onClick={() => handleSuggestedClick(s)}
                          onKeyDown={(e) => handleSuggestedTopicKeyDown(e, index, listLength)}
                          className={`text-xs px-3 py-2 rounded-xl border transition-all font-medium duration-150 ${
                            isSelected
                              ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300 shadow-sm ring-1 ring-indigo-500/20'
                              : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-indigo-300'
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* ── PROFESSIONAL MODE FIELDS ── */}
            {mode === 'noncoding' && (
              <>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">Core Tools</label>
                  
                  {/* Active Core Tool Tags */}
                  {coreTools.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pb-1.5">
                      {coreTools.map((t, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-semibold animate-fade-in-up">
                          {t}
                          <button
                            type="button"
                            onClick={() => removeCoreTool(idx)}
                            className="hover:text-white shrink-0 text-violet-400/80 focus:outline-none text-xs font-bold leading-none"
                          >
                            &times;
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="relative">
                    <input
                      type="text"
                      placeholder={coreTools.length === 0 ? "e.g. Jira, Excel, Salesforce" : "Add another tool..."}
                      value={coreToolInput}
                      onChange={(e) => setCoreToolInput(e.target.value)}
                      onKeyDown={handleCoreToolKeyDown}
                      onBlur={handleCoreToolBlur}
                      className="w-full bg-slate-950/85 border border-slate-800 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 rounded-xl px-4 py-3 text-slate-200 text-sm placeholder-slate-700 outline-none transition font-medium shadow-inner"
                    />
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                      <Wrench className="w-4 h-4" />
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-600 block font-mono">Press Enter or comma to add a tool</span>
                  
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-slate-500 font-semibold block uppercase tracking-wider">Suggested Tools:</span>
                      <input
                        type="text"
                        placeholder="Search tools..."
                        value={toolSearchQuery}
                        onChange={(e) => setToolSearchQuery(e.target.value)}
                        className="bg-slate-950/60 border border-slate-900 focus:border-violet-500/60 rounded-lg px-2.5 py-1 text-[10px] text-slate-350 placeholder-slate-800 outline-none transition font-medium w-36"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {filteredTools.length > 0 ? (
                        filteredTools.map((t, index) => {
                          const isSelected = coreTools.includes(t);
                          return (
                            <button
                              key={t}
                              id={`tool-tag-${index}`}
                              type="button"
                              onClick={() => handleSuggestedToolClick(t)}
                              onKeyDown={(e) => handleSuggestedToolKeyDown(e, index, filteredTools.length)}
                              className={`text-xs px-3 py-2 rounded-xl border transition-all font-medium duration-150 ${
                                isSelected
                                  ? 'border-violet-500 bg-violet-500/10 text-violet-300 shadow-sm ring-1 ring-violet-500/20'
                                  : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-violet-300'
                              }`}
                            >
                              {t}
                            </button>
                          );
                        })
                      ) : (
                        <span className="text-xs text-slate-600 italic py-1">No matching tools found</span>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Submit */}
            <button
              type="submit"
              className={`w-full text-white font-bold py-4 px-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] duration-150 btn-glow ${
                mode === 'noncoding'
                  ? 'bg-violet-600 hover:bg-violet-500 active:bg-violet-700 shadow-violet-600/20'
                  : 'bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 shadow-indigo-600/20'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Start Assessment Challenge
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
