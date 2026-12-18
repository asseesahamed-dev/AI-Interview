import React, { useState } from 'react';
import { 
  Bot, 
  ArrowRight, 
  Check, 
  Code2, 
  Terminal, 
  Layers, 
  BrainCircuit, 
  Sparkles, 
  Mic, 
  FileText,
  Sliders,
  Database
} from 'lucide-react';

interface StartInterviewProps {
  onStart: (config: {
    role: string;
    interviewType: string;
    difficulty: string;
    totalQuestions: number;
    mode: string;
  }) => Promise<void>;
  loading: boolean;
}

export const StartInterview: React.FC<StartInterviewProps> = ({
  onStart,
  loading
}) => {
  const [selectedRole, setSelectedRole] = useState('Java Developer');
  const [customRole, setCustomRole] = useState('');
  const [interviewType, setInterviewType] = useState('Technical');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [questionCount, setQuestionCount] = useState(5);
  const [mode, setMode] = useState('Text');

  const roles = [
    {
      id: 'Java Developer',
      title: 'Java Developer',
      desc: 'Core Java 17+, JVM, Collections, Multithreading, Spring Boot 3 & Hibernate',
      badge: 'Recommended',
      icon: Code2
    },
    {
      id: 'Backend Developer',
      title: 'Backend Developer',
      desc: 'Microservices, REST APIs, SQL Optimization, Redis, System Design & Concurrency',
      icon: Database
    },
    {
      id: 'Full Stack Developer',
      title: 'Full Stack Developer',
      desc: 'React, Spring/Node backend, HTTP/REST, Authentication & Database modeling',
      icon: Layers
    },
    {
      id: 'Software Engineer',
      title: 'Software Engineer',
      desc: 'Algorithms, Data Structures, OOP Principles, Design Patterns & Clean Code',
      icon: Terminal
    },
    {
      id: 'Python Developer',
      title: 'Python Developer',
      desc: 'Python OOP, FastAPI/Django, Concurrency, Asyncio & Performance Profiling',
      icon: Code2
    },
    {
      id: 'Data Analyst',
      title: 'Data Analyst',
      desc: 'Advanced SQL, Relational Modeling, ETL Pipelines, Query Optimization',
      icon: BrainCircuit
    },
    {
      id: 'Custom Role',
      title: 'Custom Job Role',
      desc: 'Define any targeted job title or specialized engineering focus',
      icon: Sliders
    }
  ];

  const types = [
    { id: 'Technical', label: 'Technical', desc: 'Deep dive into language internals & architecture' },
    { id: 'HR', label: 'HR / Behavioral', desc: 'Communication, conflict resolution & teamwork' },
    { id: 'Coding', label: 'Coding & Algorithmic', desc: 'Data structures, complexity & logic design' },
    { id: 'Mixed', label: 'Mixed Comprehensive', desc: 'Balanced technical, behavioral & architecture' }
  ];

  const difficulties = [
    { id: 'Beginner', label: 'Beginner', desc: 'Core syntax, basics & definitions' },
    { id: 'Intermediate', label: 'Intermediate', desc: 'Real-world design, trade-offs & edge cases' },
    { id: 'Advanced', label: 'Advanced', desc: 'Low-level internals, high-load scaling & concurrency' }
  ];

  const questionCounts = [5, 10, 15, 20];

  const handleLaunch = async () => {
    const finalRole = selectedRole === 'Custom Role' && customRole.trim() 
      ? customRole.trim() 
      : selectedRole;

    await onStart({
      role: finalRole,
      interviewType,
      difficulty,
      totalQuestions: questionCount,
      mode
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Interactive Setup</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Configure Your Interview
        </h1>
        <p className="text-slate-400 text-sm">
          Customize your role, question focus, and initial difficulty. The AI interviewer will calibrate dynamically as you answer.
        </p>
      </div>

      <div className="space-y-8 bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        
        {/* 1. SELECT JOB ROLE */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-xs font-mono">1</span>
              Select Target Job Role
            </label>
            <span className="text-xs text-slate-400">Chosen: <strong className="text-indigo-400">{selectedRole}</strong></span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {roles.map((r) => {
              const Icon = r.icon;
              const isSelected = selectedRole === r.id;
              return (
                <div
                  key={r.id}
                  onClick={() => setSelectedRole(r.id)}
                  className={`relative p-4 rounded-2xl border cursor-pointer transition-all duration-200 flex flex-col justify-between ${
                    isSelected
                      ? 'bg-indigo-600/15 border-indigo-500/80 shadow-lg shadow-indigo-600/10'
                      : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700 hover:bg-slate-950'
                  }`}
                >
                  {r.badge && (
                    <span className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {r.badge}
                    </span>
                  )}
                  <div>
                    <div className="flex items-center gap-2.5 mb-2">
                      <div className={`p-2 rounded-xl ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <h4 className="text-sm font-bold text-white">{r.title}</h4>
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-2">{r.desc}</p>
                  </div>
                  {isSelected && (
                    <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-indigo-400">
                      <Check className="w-3.5 h-3.5" />
                      <span>Selected Role</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {selectedRole === 'Custom Role' && (
            <div className="pt-2 animate-in fade-in duration-200">
              <input
                type="text"
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                placeholder="Enter custom role title (e.g. Distributed Systems Engineer, Android Architect)..."
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}
        </div>

        {/* 2. INTERVIEW TYPE */}
        <div className="space-y-4 pt-4 border-t border-slate-800/80">
          <label className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-xs font-mono">2</span>
            Interview Type
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {types.map((t) => {
              const isSelected = interviewType === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => setInterviewType(t.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-indigo-600/15 border-indigo-500/80'
                      : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white">{t.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                  </div>
                  <p className="text-[11px] text-slate-400">{t.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. INITIAL DIFFICULTY & QUESTION COUNT */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4 border-t border-slate-800/80">
          
          {/* Difficulty */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-xs font-mono">3</span>
              Starting Difficulty (Adaptive)
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {difficulties.map((d) => {
                const isSelected = difficulty === d.id;
                return (
                  <button
                    type="button"
                    key={d.id}
                    onClick={() => setDifficulty(d.id)}
                    className={`py-3 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div>{d.label}</div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400">
              * Note: The AI interviewer dynamically scales difficulty up or down based on your answer scores.
            </p>
          </div>

          {/* Number of Questions */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-xs font-mono">4</span>
              Number of Questions
            </label>
            <div className="grid grid-cols-4 gap-2.5">
              {questionCounts.map((count) => {
                const isSelected = questionCount === count;
                return (
                  <button
                    type="button"
                    key={count}
                    onClick={() => setQuestionCount(count)}
                    className={`py-3 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {count} Questions
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400">
              Recommended: 5 questions (~15 mins) for comprehensive technical evaluation.
            </p>
          </div>

        </div>

        {/* 5. INTERVIEW MODE */}
        <div className="space-y-3 pt-4 border-t border-slate-800/80">
          <label className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-xs font-mono">5</span>
            Interview Mode
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
            <div
              onClick={() => setMode('Text')}
              className={`p-3.5 rounded-xl border cursor-pointer flex items-center gap-3 ${
                mode === 'Text'
                  ? 'bg-indigo-600/15 border-indigo-500'
                  : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
              }`}
            >
              <FileText className={`w-5 h-5 ${mode === 'Text' ? 'text-indigo-400' : 'text-slate-400'}`} />
              <div>
                <div className="text-xs font-bold text-white">Text Mode</div>
                <div className="text-[11px] text-slate-400">Type explanations in rich text box</div>
              </div>
            </div>

            <div
              onClick={() => setMode('Voice')}
              className={`p-3.5 rounded-xl border cursor-pointer flex items-center gap-3 ${
                mode === 'Voice'
                  ? 'bg-indigo-600/15 border-indigo-500'
                  : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
              }`}
            >
              <Mic className={`w-5 h-5 ${mode === 'Voice' ? 'text-indigo-400' : 'text-slate-400'}`} />
              <div>
                <div className="text-xs font-bold text-white">Voice & Audio Mode</div>
                <div className="text-[11px] text-slate-400">Listen to AI speech + dictate answers</div>
              </div>
            </div>
          </div>
        </div>

        {/* Launch Button */}
        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <Bot className="w-4 h-4 text-indigo-400" />
            <span>AI Interviewer will generate a custom opening problem statement.</span>
          </div>

          <button
            onClick={handleLaunch}
            disabled={loading}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Initializing AI Interviewer...</span>
              </>
            ) : (
              <>
                <span>Start Interview →</span>
              </>
            )}
          </button>
        </div>

      </div>

    </div>
  );
};
