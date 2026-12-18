import React from 'react';
import { 
  Bot, 
  Sparkles, 
  ArrowRight, 
  BrainCircuit, 
  CheckCircle2, 
  TrendingUp, 
  ShieldCheck, 
  Layers, 
  Code, 
  Database, 
  Cpu, 
  Zap, 
  Award,
  PlayCircle
} from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
  onViewDemo: () => void;
  onOpenArch: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStart,
  onViewDemo,
  onOpenArch
}) => {
  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col bg-slate-950 overflow-hidden">
      
      {/* Background Glows */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-tr from-indigo-600/15 via-violet-600/15 to-cyan-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-[40%] right-[-10%] w-[500px] h-[500px] bg-blue-600/10 blur-[150px] rounded-full pointer-events-none" />

      {/* HERO SECTION */}
      <section className="relative pt-12 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
        
        {/* Left Hero Content */}
        <div className="flex-1 text-center lg:text-left z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-6">
            <Sparkles className="w-3.5 h-3.5 animate-pulse text-indigo-400" />
            <span>Practice smarter. Interview better.</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15] mb-6">
            AI-Powered <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
              Interview Practice
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed mb-8">
            Experience realistic technical interviews powered by AI. Improve your technical knowledge, communication, and confidence with real-time adaptive questioning and deep rubric evaluations.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <button
              onClick={onStart}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-base text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Start Interview</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onViewDemo}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-semibold text-base text-slate-200 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 hover:border-slate-600 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
            >
              <PlayCircle className="w-4 h-4 text-indigo-400" />
              <span>View Demo</span>
            </button>
          </div>

          {/* Quick Metrics Badge */}
          <div className="mt-10 pt-8 border-t border-slate-800/80 grid grid-cols-3 gap-6 max-w-lg mx-auto lg:mx-0">
            <div>
              <div className="text-2xl font-bold text-white">4-Dim</div>
              <div className="text-xs text-slate-400 mt-0.5">Rubric Evaluation</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-indigo-400">Adaptive</div>
              <div className="text-xs text-slate-400 mt-0.5">Dynamic Difficulty</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-emerald-400">100%</div>
              <div className="text-xs text-slate-400 mt-0.5">Production Ready</div>
            </div>
          </div>
        </div>

        {/* Right Animated AI Interviewer Visual */}
        <div className="flex-1 w-full max-w-lg lg:max-w-none relative z-10">
          <div className="relative mx-auto rounded-2xl bg-gradient-to-b from-slate-800/90 via-slate-900/90 to-slate-950 p-1 shadow-2xl shadow-indigo-950/60 border border-slate-800">
            
            {/* Mock Interview Window Bar */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/90 bg-slate-950/60 rounded-t-xl">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>AI Interviewer Active</span>
              </div>
              <div className="text-xs font-medium px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                Java Developer
              </div>
            </div>

            {/* Simulated Live Interview Card */}
            <div className="p-6 space-y-5">
              
              {/* Interviewer Persona Card */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-900/80 border border-indigo-500/20 shadow-inner">
                <div className="relative">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-600/30">
                    <Bot className="w-7 h-7 text-white" />
                  </div>
                  <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-slate-900 rounded-full" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">AI Interviewer</span>
                    <span className="text-[10px] text-slate-400 font-mono">Q2 of 5 • Intermediate</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-100 mt-1">
                    "Explain the difference between ArrayList and LinkedList in Java, and when to use each in terms of time complexity."
                  </p>
                </div>
              </div>

              {/* Real-time Rubric Evaluation pill */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <BrainCircuit className="w-4 h-4 text-violet-400" />
                    Real-Time AI Evaluation
                  </span>
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    8.5 / 10
                  </span>
                </div>

                {/* Score meters */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>Correctness</span>
                      <span className="text-white font-mono">9.0/10</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full w-[90%]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>Technical Depth</span>
                      <span className="text-white font-mono">8.0/10</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full w-[80%]" />
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 border-t border-slate-800/80 pt-2 flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">Adaptive rule triggered: Next question difficulty adjusted to <strong className="text-indigo-300">Advanced</strong>.</span>
                </div>
              </div>

            </div>
          </div>
        </div>

      </section>

      {/* FEATURES SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/60">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-400 mb-3">
            Core Capabilities
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Designed to Simulate Real Technical Hiring Rounds
          </h3>
          <p className="text-slate-400 text-sm sm:text-base mt-4">
            Engineered with deep rubric analysis, personalized follow-ups, and adaptive difficulty so you practice with maximum fidelity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 hover:bg-slate-900 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Bot className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">AI-Powered Questions</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Dynamically generated scenario-based questions tailored specifically to Java, Spring Boot, System Design, and custom software roles.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 hover:bg-slate-900 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">Adaptive Interviews</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              If you excel, the AI interviewer challenges you with advanced concurrency and architecture; if you struggle, it helps verify core fundamentals.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 hover:bg-slate-900 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Zap className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">Real-Time Evaluation</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Submissions receive instantaneous multidimensional grading across Correctness, Technical Depth, Relevance, and Communication.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 hover:bg-slate-900 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Award className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">Detailed Feedback</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Understand precisely what concepts you articulated well, what critical edge cases were missed, and how to structure stronger answers.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 hover:bg-slate-900 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">Performance Analytics</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Visualize score progression over time, topic mastery heatmaps, and category breakdowns with professional Chart.js analytics.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 hover:bg-slate-900 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-pink-500/10 text-pink-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Layers className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">Interview History</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Review full transcripts, revisit questions, and inspect comprehensive hiring committee reports from past mock sessions.
            </p>
          </div>

        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/60">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-400 mb-3">
            Workflow
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            How It Works
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          <div className="relative p-6 rounded-2xl bg-slate-900/40 border border-slate-800 flex flex-col items-start">
            <span className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 font-mono font-bold flex items-center justify-center text-sm mb-4">
              01
            </span>
            <h4 className="text-base font-bold text-white mb-2">Choose Your Interview</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Select your target job role (Java Developer, Backend, Full Stack), interview type, difficulty, and question count.
            </p>
          </div>

          <div className="relative p-6 rounded-2xl bg-slate-900/40 border border-slate-800 flex flex-col items-start">
            <span className="w-8 h-8 rounded-lg bg-violet-600/20 text-violet-400 font-mono font-bold flex items-center justify-center text-sm mb-4">
              02
            </span>
            <h4 className="text-base font-bold text-white mb-2">Answer AI Questions</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Read or listen to the AI interviewer prompt and type your technical explanation, architecture diagrams, or code rationale.
            </p>
          </div>

          <div className="relative p-6 rounded-2xl bg-slate-900/40 border border-slate-800 flex flex-col items-start">
            <span className="w-8 h-8 rounded-lg bg-cyan-600/20 text-cyan-400 font-mono font-bold flex items-center justify-center text-sm mb-4">
              03
            </span>
            <h4 className="text-base font-bold text-white mb-2">Receive Intelligent Feedback</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Get an instant multidimensional rubric score, highlighted strengths, and identified missing concepts before moving forward.
            </p>
          </div>

          <div className="relative p-6 rounded-2xl bg-slate-900/40 border border-slate-800 flex flex-col items-start">
            <span className="w-8 h-8 rounded-lg bg-emerald-600/20 text-emerald-400 font-mono font-bold flex items-center justify-center text-sm mb-4">
              04
            </span>
            <h4 className="text-base font-bold text-white mb-2">Improve Your Performance</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Review your final hiring committee report, target recommended study topics, and track your readiness on your dashboard.
            </p>
          </div>

        </div>
      </section>

      {/* TECHNOLOGIES SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/60">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-400 mb-3">
            Technology Stack
          </h2>
          <h3 className="text-3xl font-extrabold text-white tracking-tight">
            Built with Industry-Standard Engineering
          </h3>
          <p className="text-sm text-slate-400 mt-2">
            Inspect the complete, modular Java Spring Boot 3 & MySQL architecture anytime.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          
          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 text-center flex flex-col items-center hover:border-amber-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-3">
              <Code className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-white">Java 17+</h4>
            <p className="text-[11px] text-slate-400 mt-1">Modern LTS Runtime</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 text-center flex flex-col items-center hover:border-emerald-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3">
              <Layers className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-white">Spring Boot 3.x</h4>
            <p className="text-[11px] text-slate-400 mt-1">Data JPA & Security</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 text-center flex flex-col items-center hover:border-blue-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-3">
              <Database className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-white">MySQL 8.0</h4>
            <p className="text-[11px] text-slate-400 mt-1">Relational Persistence</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 text-center flex flex-col items-center hover:border-violet-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center mb-3">
              <Cpu className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-white">Gemini AI</h4>
            <p className="text-[11px] text-slate-400 mt-1">Structured Reasoning</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 text-center flex flex-col items-center hover:border-cyan-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-3">
              <Zap className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-white">REST APIs</h4>
            <p className="text-[11px] text-slate-400 mt-1">Clean Layered Architecture</p>
          </div>

        </div>

        <div className="mt-12 text-center">
          <button
            onClick={onOpenArch}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-xs text-indigo-300 bg-indigo-500/10 border border-indigo-500/30 hover:bg-indigo-500/20 transition-all cursor-pointer"
          >
            <span>Explore Spring Boot Backend Code & Architecture Explorer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 border-t border-slate-900 bg-slate-950 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-400">
            <Bot className="w-4 h-4 text-indigo-400" />
            <span className="font-semibold text-slate-200">InterviewAI</span> — Intelligent AI Interview Platform
          </div>
          <div className="text-slate-400">
            Practice smarter. Interview better. • Built for placement, portfolio & production.
          </div>
        </div>
      </footer>

    </div>
  );
};
