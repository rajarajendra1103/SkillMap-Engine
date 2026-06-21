import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { Terminal, Send, AlertCircle, FileCode, Lightbulb, ChevronRight, ChevronDown } from 'lucide-react';
import { useBehaviorTracker } from '../hooks/useBehaviorTracker';
import BehaviorPanel from './BehaviorPanel';

const LANGUAGE_TEMPLATES = {
  JavaScript: `/**
 * Implement your solution here.
 * 
 * @param {any} input - The input parameter to be processed.
 * @returns {any} The processed output matching constraints.
 */
function solution(input) {
  // Write your code here
  return null;
}
`,
  TypeScript: `/**
 * Implement your solution here.
 * 
 * @param input - The input parameter to be processed.
 * @returns The processed output matching constraints.
 */
function solution(input: any): any {
  // Write your code here
  return null;
}
`,
  Python: `def solution(input_data):
    """
    Implement your solution here.
    
    :param input_data: The input to process.
    :return: Processed output.
    """
    # Write your code here
    return None
`,
  Go: `package main

import "fmt"

// Solution processes inputs according to parameters.
func Solution(input interface{}) interface{} {
    // Write your code here
    return nil
}

func main() {
    fmt.Println(Solution("test"))
}
`,
  Rust: `// Implement your solution here.
pub fn solution(input: &str) -> String {
    // Write your code here
    String::new()
}

fn main() {
    println!("{}", solution("test"));
}
`,
  'C++': `#include <iostream>
#include <string>

// Implement your solution here
std::string solution(const std::string& input) {
    // Write your code here
    return "";
}

int main() {
    std::cout << solution("test") << std::endl;
    return 0;
}
`,
  Java: `public class Solution {
    /**
     * Implement your solution here.
     */
    public static Object solution(Object input) {
        // Write your code here
        return null;
    }

    public static void main(String[] args) {
        System.out.println(solution("test"));
    }
}
`
};

const mapLanguageToMonaco = (lang) => {
  const map = {
    'JavaScript': 'javascript',
    'TypeScript': 'typescript',
    'Python': 'python',
    'Go': 'go',
    'Rust': 'rust',
    'C++': 'cpp',
    'Java': 'java'
  };
  return map[lang] || 'javascript';
};

export default function CodingChallenge({ language, topic, challenges, currentChallengeIndex, totalChallenges, onSubmit }) {
  const [code, setCode] = useState('');
  const [hintOpen, setHintOpen] = useState(false);
  const editorRef = useRef(null);
  const disposablesRef = useRef([]);

  // Current challenge derived from props
  const codingQuestion = challenges?.[currentChallengeIndex] ?? null;
  const isLastChallenge = currentChallengeIndex >= totalChallenges - 1;

  // Initialize behavior tracker hook
  const tracker = useBehaviorTracker();

  // Reset editor and tracker when the challenge index changes
  useEffect(() => {
    const template = LANGUAGE_TEMPLATES[language] || LANGUAGE_TEMPLATES['JavaScript'];
    setCode(template);
    setHintOpen(false);
    tracker.startTracking(template.length);

    // Clean up event listeners on unmount / challenge change
    return () => {
      disposablesRef.current.forEach(d => d.dispose());
      disposablesRef.current = [];
      tracker.resetMetrics();
    };
  }, [language, currentChallengeIndex]);

  const handleEditorMount = (editor, monaco) => {
    editorRef.current = editor;

    // Monaco keydown listener for keyboard tracking
    const disposableKeyDown = editor.onKeyDown((e) => {
      tracker.handleKeystroke(e.browserEvent);

      // Keyboard Shortcut: Ctrl + Enter to submit code
      if (e.ctrlKey && e.keyCode === monaco.KeyCode.Enter) {
        e.preventDefault();
        e.stopPropagation();
        handleSubmit();
      }
    });

    // Monaco paste event listener
    const disposablePaste = editor.onDidPaste(() => {
      tracker.handlePaste();
    });

    disposablesRef.current = [disposableKeyDown, disposablePaste];
  };

  const handleEditorChange = (value) => {
    const codeValue = value || '';
    setCode(codeValue);
    tracker.handleContentChange(codeValue);
  };

  const handleSubmit = () => {
    const finalMetrics = tracker.stopTracking();
    onSubmit(code, finalMetrics);
  };

  // Derived file extension for the editor tab label
  const monacoLang = mapLanguageToMonaco(language);
  const fileExt = monacoLang === 'cpp' ? 'cpp' : monacoLang === 'javascript' ? 'js' : monacoLang === 'typescript' ? 'ts' : monacoLang;

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col gap-6 animate-fade-in-up">

      {/* Title block */}
      <div className="flex flex-col md:flex-row justify-between md:items-center bg-slate-950/80 border border-slate-900 rounded-2xl px-6 py-5 gap-4 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FileCode className="w-5 h-5 text-indigo-400" />
            Phase 2: Coding Challenge
          </h2>
          <p className="text-slate-400 text-xs mt-0.5 font-mono">
            Language: <span className="text-indigo-300 font-semibold">{language}</span> &middot; Topic: <span className="text-indigo-300 font-semibold">"{topic}"</span>
          </p>
        </div>
        <div className="text-[10px] font-mono text-slate-500 bg-slate-950 px-3.5 py-2 rounded-xl border border-slate-900 flex items-center gap-2 shadow-inner">
          <Terminal className="w-3.5 h-3.5 text-indigo-400" />
          <span>Press <kbd className="bg-slate-900 px-1.5 py-0.5 rounded text-indigo-300 font-black border border-slate-800">Ctrl+Enter</kbd> to Submit</span>
        </div>
      </div>

      {/* Challenge Progress Indicator */}
      <div className="flex items-center gap-3 px-1">
        {Array.from({ length: totalChallenges }).map((_, i) => {
          const isDone = i < currentChallengeIndex;
          const isActive = i === currentChallengeIndex;
          return (
            <React.Fragment key={i}>
              <div className={`flex items-center gap-2 text-xs font-mono font-semibold transition-all ${
                isActive ? 'text-indigo-300' : isDone ? 'text-emerald-400' : 'text-slate-600'
              }`}>
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center border text-[10px] font-mono font-black transition-all ${
                  isActive
                    ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300 shadow-[0_0_8px_rgba(99,102,241,0.2)]'
                    : isDone
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.2)]'
                    : 'bg-slate-950 border-slate-900 text-slate-600'
                }`}>
                  {isDone ? '✓' : i + 1}
                </div>
                <span className="hidden sm:inline">Challenge {i + 1}</span>
              </div>
              {i < totalChallenges - 1 && (
                <div className={`flex-1 h-0.5 transition-all ${isDone ? 'bg-emerald-500/40' : 'bg-slate-900'}`} />
              )}
            </React.Fragment>
          );
        })}
        <span className="ml-auto text-[10px] font-mono text-slate-500 shrink-0">
          {currentChallengeIndex + 1} / {totalChallenges}
        </span>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

        {/* Left Side: Question Description & Editor */}
        <div className="lg:col-span-8 flex flex-col gap-6">

          {/* Question Description */}
          {codingQuestion && (
            <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
              <div>
                <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest block mb-1">Problem Statement</span>
                <h3 className="text-lg font-bold text-white">{codingQuestion.title}</h3>
              </div>

              <div className="text-sm text-slate-300 whitespace-pre-line leading-relaxed">
                {codingQuestion.description}
              </div>

              {/* Examples */}
              {codingQuestion.examples && codingQuestion.examples.length > 0 && (
                <div className="space-y-3 pt-2">
                  <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase tracking-wider">Example Cases:</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {codingQuestion.examples.map((ex, i) => (
                      <div key={i} className="bg-slate-950/80 border border-slate-900/60 rounded-xl p-3.5 font-mono text-xs space-y-1 shadow-inner">
                        <div className="flex gap-2">
                          <span className="text-slate-500 select-none">IN:</span>
                          <span className="text-slate-300">{ex.input}</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-indigo-400 select-none">OUT:</span>
                          <span className="text-indigo-300">{ex.output}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Collapsible Hint */}
              {codingQuestion.hint && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setHintOpen(prev => !prev)}
                    className="flex items-center gap-2 text-xs font-semibold text-amber-400/80 hover:text-amber-300 transition-colors group"
                  >
                    <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                    <span>{hintOpen ? 'Hide Hint' : 'Show Hint'}</span>
                    {hintOpen
                      ? <ChevronDown className="w-3 h-3 transition-transform" />
                      : <ChevronRight className="w-3 h-3 transition-transform" />
                    }
                  </button>
                  {hintOpen && (
                    <div className="mt-2 bg-amber-500/5 border border-amber-500/20 rounded-xl px-4 py-3.5 text-xs text-amber-200/80 leading-relaxed animate-fade-in-up">
                      💡 {codingQuestion.hint}
                    </div>
                  )}
                </div>
              )}

              {/* Legacy constraints support */}
              {codingQuestion.constraints && codingQuestion.constraints.length > 0 && (
                <div className="space-y-2 pt-1">
                  <span className="text-xs font-semibold text-slate-400 block">Constraints &amp; Assumptions:</span>
                  <ul className="list-disc pl-5 text-xs text-slate-400 space-y-1">
                    {codingQuestion.constraints.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Monaco Editor Wrapper */}
          <div className="flex-1 min-h-[450px] relative rounded-2xl overflow-hidden border border-slate-800 shadow-xl bg-slate-950">
            <div className="bg-slate-900/40 border-b border-slate-950 px-4 py-3 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-2 font-bold text-slate-300">
                <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block animate-pulse shadow-[0_0_6px_rgba(99,102,241,0.6)]"></span>
                solution.{fileExt}
              </span>
              <span className="text-[10px] text-slate-600 uppercase tracking-widest font-bold">vs-dark</span>
            </div>

            <div className="h-[412px]">
              <Editor
                height="100%"
                language={monacoLang}
                theme="vs-dark"
                value={code}
                onChange={handleEditorChange}
                onMount={handleEditorMount}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  fontFamily: "'JetBrains Mono', monospace",
                  automaticLayout: true,
                  scrollbar: {
                    verticalScrollbarSize: 8,
                    horizontalScrollbarSize: 8
                  },
                  lineNumbersMinChars: 3,
                  cursorBlinking: 'smooth',
                  cursorSmoothCaretAnimation: 'on',
                  padding: { top: 12, bottom: 12 }
                }}
              />
            </div>
          </div>
        </div>

        {/* Right Side: Live Telemetry & Submit Actions */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Live Behavior Tracker Dashboard */}
          <div className="flex-1">
            <BehaviorPanel metrics={tracker.liveMetrics} mode="coding" />
          </div>

          {/* Actions Container */}
          <div className="glass-panel rounded-2xl p-6 border border-slate-800/80 shadow-xl flex flex-col gap-3">
            <div className="flex gap-2 text-xs text-slate-500 bg-slate-950 p-3.5 rounded-xl border border-slate-900 leading-normal">
              <AlertCircle className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>
                {isLastChallenge
                  ? 'Static analysis does not compile or run your solution on a server. It evaluates clean code conventions, logic safety, and structural best practices.'
                  : `Complete this challenge and click below to proceed to Challenge ${currentChallengeIndex + 2}.`
                }
              </span>
            </div>

            <button
              onClick={handleSubmit}
              className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-indigo-600/10 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] duration-150 btn-glow text-sm font-mono uppercase tracking-wider"
            >
              {isLastChallenge ? (
                <>
                  <Send className="w-4 h-4" />
                  Submit Assessment
                </>
              ) : (
                <>
                  <ChevronRight className="w-4 h-4" />
                  Submit &amp; Next
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
