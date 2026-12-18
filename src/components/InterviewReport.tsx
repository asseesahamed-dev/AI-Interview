import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  Trophy, 
  CheckCircle2, 
  AlertTriangle, 
  BookOpen, 
  RotateCcw, 
  LayoutDashboard, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  Share2,
  FileCheck,
  Lightbulb,
  Code2
} from 'lucide-react';
import { Interview } from '../types';

interface InterviewReportProps {
  interview: Interview;
  onRetry: () => void;
  onDashboard: () => void;
}

export const InterviewReport: React.FC<InterviewReportProps> = ({
  interview,
  onRetry,
  onDashboard
}) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'transcript'>('summary');
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null);

  // Trigger celebration confetti upon mount
  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      // ignore
    }
  }, []);

  const score = interview.score || 78;
  const categories = interview.categoryScores || {
    technicalKnowledge: 78,
    problemSolving: 72,
    communication: 84,
    technicalDepth: 70
  };

  const strengths = interview.strengths && interview.strengths.length > 0 
    ? interview.strengths 
    : [
        'Clear problem explanation and structured approach',
        'Strong baseline understanding of core language patterns',
        'Good logical flow between concepts'
      ];

  const areasToImprove = interview.areasToImprove && interview.areasToImprove.length > 0
    ? interview.areasToImprove
    : [
        'Elaborate more on distributed concurrency and scalability',
        'Provide concrete code examples when discussing internals'
      ];

  const recommendedTopics = interview.recommendedTopics && interview.recommendedTopics.length > 0
    ? interview.recommendedTopics
    : ['Java Collections & Time Complexity', 'Multithreading & JMM', 'Spring Transaction Isolation'];

  const aiSummary = interview.aiSummary || 
    'The candidate demonstrated consistent foundational competence across all tested topics, showing readiness for technical rounds with minor focus needed on production edge cases.';

  // Circular score progress calculation
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-300">
      
      {/* Top Banner */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Hiring Assessment Ready</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          Interview Completed 🎉
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Comprehensive AI performance evaluation for <strong className="text-indigo-400">{interview.role}</strong> ({interview.interviewType} Interview).
        </p>
      </div>

      {/* Main Score & Category Breakdown Card */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
        
        {/* Overall Score Circular Gauge (4 Cols) */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-6 rounded-2xl bg-slate-950/80 border border-slate-800 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Overall Score</p>
          
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 128 128">
              {/* Background circle */}
              <circle
                cx="64"
                cy="64"
                r={radius}
                className="text-slate-800"
                strokeWidth="10"
                stroke="currentColor"
                fill="transparent"
              />
              {/* Progress circle */}
              <circle
                cx="64"
                cy="64"
                r={radius}
                className={score >= 75 ? "text-emerald-500" : score >= 60 ? "text-amber-500" : "text-rose-500"}
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
                style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-extrabold text-white tracking-tight font-mono">{score}</span>
              <span className="text-xs text-slate-400 font-semibold">/ 100</span>
            </div>
          </div>

          <div className="mt-4">
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              score >= 75 
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                : score >= 60 
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
            }`}>
              {score >= 80 ? 'Exceptional Performance' : score >= 70 ? 'Strong Candidate' : 'Needs Practice'}
            </span>
          </div>
        </div>

        {/* 4 Category Scores Meters (7 Cols) */}
        <div className="md:col-span-7 flex flex-col justify-center space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1">
            Category Breakdown
          </h3>

          <div className="space-y-3.5">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-slate-300">Technical Knowledge</span>
                <span className="text-emerald-400 font-mono">{categories.technicalKnowledge}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 rounded-full" 
                  style={{ width: `${categories.technicalKnowledge}%` }} 
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-slate-300">Problem Solving & Relevance</span>
                <span className="text-cyan-400 font-mono">{categories.problemSolving}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div 
                  className="h-full bg-cyan-500 rounded-full" 
                  style={{ width: `${categories.problemSolving}%` }} 
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-slate-300">Communication & Clarity</span>
                <span className="text-violet-400 font-mono">{categories.communication}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div 
                  className="h-full bg-violet-500 rounded-full" 
                  style={{ width: `${categories.communication}%` }} 
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-slate-300">Technical Depth & Concurrency</span>
                <span className="text-indigo-400 font-mono">{categories.technicalDepth}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div 
                  className="h-full bg-indigo-500 rounded-full" 
                  style={{ width: `${categories.technicalDepth}%` }} 
                />
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* AI Hiring Committee Summary */}
      <div className="p-6 rounded-3xl bg-indigo-950/20 border border-indigo-500/25 space-y-2">
        <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          <span>AI Interviewer Executive Summary</span>
        </div>
        <p className="text-sm text-slate-200 leading-relaxed font-normal">
          {aiSummary}
        </p>
      </div>

      {/* Strengths & Areas to Improve Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Strengths */}
        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5" />
            <span>Demonstrated Strengths</span>
          </div>
          <div className="space-y-2.5">
            {strengths.map((str, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-slate-200 flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                <span>{str}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Areas to Improve */}
        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <AlertTriangle className="w-5 h-5" />
            <span>Areas to Improve</span>
          </div>
          <div className="space-y-2.5">
            {areasToImprove.map((area, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-slate-200 flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                <span>{area}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Recommended Topics */}
      <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-white font-bold text-sm">
          <BookOpen className="w-4 h-4 text-indigo-400" />
          <span>Recommended Study Topics for Your Next Round</span>
        </div>
        <div className="flex flex-wrap gap-2.5 pt-1">
          {recommendedTopics.map((topic, idx) => (
            <span
              key={idx}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-xs font-semibold text-indigo-300"
            >
              {topic}
            </span>
          ))}
        </div>
      </div>

      {/* Question Transcript Accordion */}
      <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <FileCheck className="w-4 h-4 text-indigo-400" />
          <span>Detailed Question Transcript & AI Rubrics</span>
        </h3>

        <div className="space-y-3">
          {interview.questions.map((q, idx) => {
            const isExpanded = expandedQuestion === idx;
            return (
              <div
                key={q.id || idx}
                className="border border-slate-800 rounded-2xl bg-slate-950/70 overflow-hidden"
              >
                <div
                  onClick={() => setExpandedQuestion(isExpanded ? null : idx)}
                  className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-900/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-indigo-600/20 text-indigo-400 text-xs font-bold flex items-center justify-center font-mono">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-xs sm:text-sm font-semibold text-white line-clamp-1">
                        {q.questionText}
                      </p>
                      <p className="text-[11px] text-slate-400">{q.topic} • {q.difficulty}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {q.answer && (
                      <span className="text-xs font-bold text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        {q.answer.overallScore} / 10
                      </span>
                    )}
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-slate-800/80 space-y-3 text-xs">
                    <div>
                      <strong className="text-slate-400 block mb-1">Your Submitted Answer:</strong>
                      <p className="p-3 rounded-xl bg-slate-900 text-slate-200 leading-relaxed font-sans whitespace-pre-wrap">
                        {q.answer?.answerText || '[No answer recorded]'}
                      </p>
                    </div>

                    {q.answer?.feedback && (
                      <div>
                        <strong className="text-indigo-400 block mb-1">Evaluator Feedback:</strong>
                        <p className="text-slate-300 leading-relaxed whitespace-pre-line">{q.answer.feedback}</p>
                      </div>
                    )}

                    {q.answer?.followUpQuestion && (
                      <div className="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300">
                        <strong>Suggested Follow-up Question:</strong> {q.answer.followUpQuestion}
                      </div>
                    )}

                    {q.answer?.learningGuide && (
                      <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-3 mt-2">
                        <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wide">
                          <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                          <span>Show Answer &amp; Learning Guide</span>
                        </div>
                        <div className="text-xs text-slate-300 space-y-1">
                          <strong className="text-amber-200 block">📚 Concept Explanation:</strong>
                          <p className="leading-relaxed whitespace-pre-line">{q.answer.learningGuide.conceptExplanation}</p>
                        </div>
                        <div className="text-xs text-slate-200 bg-slate-950/70 p-3 rounded-lg border border-indigo-500/20">
                          <strong className="text-indigo-300 block mb-1">🎯 Perfect Interview Answer:</strong>
                          <p className="italic leading-relaxed">&ldquo;{q.answer.learningGuide.perfectAnswer}&rdquo;</p>
                        </div>
                        {q.answer.learningGuide.exampleCode && (
                          <div className="text-xs space-y-1">
                            <strong className="text-cyan-300 block flex items-center gap-1.5">
                              <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                              <span>💻 Example:</span>
                            </strong>
                            <pre className="p-2.5 rounded bg-slate-950 text-emerald-300 font-mono text-[11px] overflow-x-auto leading-relaxed border border-slate-800">
                              <code>{q.answer.learningGuide.exampleCode}</code>
                            </pre>
                            {q.answer.learningGuide.exampleExplanation && (
                              <p className="text-[11px] text-slate-400">{q.answer.learningGuide.exampleExplanation}</p>
                            )}
                          </div>
                        )}
                        {q.answer.learningGuide.keyPoints && q.answer.learningGuide.keyPoints.length > 0 && (
                          <div className="text-xs space-y-1">
                            <strong className="text-emerald-300 block">📝 Key Points:</strong>
                            <ul className="space-y-0.5 pl-4 list-disc text-slate-300 text-[11px]">
                              {q.answer.learningGuide.keyPoints.map((pt: string, pIdx: number) => (
                                <li key={pIdx}>{pt}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
        <button
          onClick={onRetry}
          className="w-full sm:w-auto px-6 py-3 rounded-xl font-semibold text-sm text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Retry Interview</span>
        </button>

        <button
          onClick={onDashboard}
          className="w-full sm:w-auto px-8 py-3 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>
      </div>

    </div>
  );
};
