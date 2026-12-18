import React, { useState, useEffect, useRef } from 'react';
import {
  Lightbulb,
  BookOpen,
  Target,
  Code2,
  ListChecks,
  Volume2,
  Square,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Copy,
  Check,
  Loader2
} from 'lucide-react';
import { LearningGuide } from '../types';

interface ShowAnswerSectionProps {
  learningGuide?: LearningGuide;
  questionText: string;
  topic?: string;
  difficulty?: string;
  candidateAnswer?: string;
  strengths?: string[];
  missingConcepts?: string[];
  interviewId?: number;
  questionId?: number;
  onGuideLoaded?: (guide: LearningGuide) => void;
  defaultOpen?: boolean;
}

export const ShowAnswerSection: React.FC<ShowAnswerSectionProps> = ({
  learningGuide: initialGuide,
  questionText,
  topic,
  difficulty = 'Intermediate',
  candidateAnswer,
  strengths = [],
  missingConcepts = [],
  interviewId,
  questionId,
  onGuideLoaded,
  defaultOpen = false
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [guide, setGuide] = useState<LearningGuide | undefined>(initialGuide);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Sync prop changes
  useEffect(() => {
    if (initialGuide) {
      setGuide(initialGuide);
    }
  }, [initialGuide]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggle = async () => {
    const nextState = !isOpen;
    setIsOpen(nextState);

    // If opening and guide not yet present, fetch or generate it
    if (nextState && !guide && interviewId && questionId) {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/interviews/${interviewId}/questions/${questionId}/show-answer`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ candidateAnswer, difficulty })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.learningGuide) {
            setGuide(data.learningGuide);
            if (onGuideLoaded) onGuideLoaded(data.learningGuide);
          }
        }
      } catch (err) {
        console.error('Failed to load learning guide:', err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 🔊 Audio read-aloud using browser SpeechSynthesis
  const toggleSpeech = () => {
    if (!('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToSpeak = guide
      ? `Concept: ${guide.conceptExplanation}. Perfect Interview Answer: ${guide.perfectAnswer}`
      : questionText;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const naturalVoice = voices.find(
      v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Daniel') || v.name.includes('US') || v.name.includes('UK'))
    ) || voices.find(v => v.lang.startsWith('en'));

    if (naturalVoice) utterance.voice = naturalVoice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-3">
      {/* 💡 Show Answer Toggle Button */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleToggle}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-sm ${
            isOpen
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
              : 'bg-slate-950 hover:bg-slate-900 text-amber-400 border border-amber-500/30 hover:border-amber-500/60 hover:shadow-amber-500/10'
          }`}
        >
          <Lightbulb className={`w-4 h-4 ${isOpen ? 'fill-amber-400 text-amber-400' : 'text-amber-400'}`} />
          <span>{isOpen ? '💡 Hide Answer' : '💡 Show Answer'}</span>
        </button>

        {isOpen && guide && (
          <button
            onClick={toggleSpeech}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              isSpeaking
                ? 'bg-indigo-600 text-white border-indigo-500 animate-pulse'
                : 'bg-slate-950 text-slate-300 hover:text-white border-slate-800 hover:border-indigo-500/50'
            }`}
            title="Read explanation aloud"
          >
            {isSpeaking ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>⏹ Stop</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>🔊 Listen to Answer</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Expanded Learning Explanation Box */}
      {isOpen && (
        <div className="rounded-2xl bg-gradient-to-b from-slate-950 to-slate-900/90 border border-amber-500/30 p-5 sm:p-6 shadow-2xl space-y-6 animate-in fade-in slide-in-from-top-3 duration-300">
          
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-white text-sm flex items-center gap-2">
                  <span>Learning Guide & Model Answer</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                    {difficulty} Level
                  </span>
                </h4>
                <p className="text-xs text-slate-400">
                  Concept breakdown, ideal interview phrasing, and practical code
                </p>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 italic">
              Goal: Learn the concept & ace this question next time
            </div>
          </div>

          {isLoading ? (
            <div className="py-8 flex flex-col items-center justify-center gap-2.5 text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
              <span className="text-xs">Preparing question-specific learning guide...</span>
            </div>
          ) : guide ? (
            <div className="space-y-5 text-xs sm:text-sm">
              
              {/* SECTION A: 📚 Concept Explanation */}
              <div className="space-y-2 bg-slate-900/70 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2 font-bold text-amber-400 text-xs uppercase tracking-wider">
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <span>📚 Concept Explanation</span>
                </div>
                <p className="text-slate-200 leading-relaxed font-sans">
                  {guide.conceptExplanation}
                </p>
              </div>

              {/* SECTION B: 🎯 Perfect Interview Answer */}
              <div className="space-y-2 bg-gradient-to-br from-indigo-950/40 to-slate-950 p-4 rounded-xl border border-indigo-500/40 relative group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-indigo-400 text-xs uppercase tracking-wider">
                    <Target className="w-4 h-4 text-indigo-400" />
                    <span>🎯 Perfect Interview Answer (What to Say)</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(guide.perfectAnswer)}
                    className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-white bg-slate-900/80 px-2 py-1 rounded border border-slate-800 transition-colors cursor-pointer"
                    title="Copy perfect answer to clipboard"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-950/90 border border-indigo-500/20 text-slate-100 font-sans italic leading-relaxed text-xs sm:text-sm">
                  "{guide.perfectAnswer}"
                </div>

                <p className="text-[11px] text-slate-400 leading-normal">
                  💡 This response is natural, directly answers the prompt, uses appropriate technical terminology for {difficulty} level, and avoids sounding like a textbook.
                </p>
              </div>

              {/* SECTION C: 💻 Example */}
              {guide.exampleCode && (
                <div className="space-y-2 bg-slate-900/70 p-4 rounded-xl border border-slate-800">
                  <div className="flex items-center gap-2 font-bold text-cyan-400 text-xs uppercase tracking-wider">
                    <Code2 className="w-4 h-4 text-cyan-400" />
                    <span>💻 Example</span>
                  </div>

                  <div className="rounded-lg bg-slate-950 p-3 border border-slate-800 font-mono text-[11px] sm:text-xs text-emerald-300 overflow-x-auto leading-relaxed">
                    <pre>{guide.exampleCode}</pre>
                  </div>

                  {guide.exampleExplanation && (
                    <p className="text-slate-300 text-xs leading-relaxed">
                      {guide.exampleExplanation}
                    </p>
                  )}
                </div>
              )}

              {/* SECTION D: 📝 Key Points */}
              {guide.keyPoints && guide.keyPoints.length > 0 && (
                <div className="space-y-2 bg-slate-900/70 p-4 rounded-xl border border-slate-800">
                  <div className="flex items-center gap-2 font-bold text-violet-400 text-xs uppercase tracking-wider">
                    <ListChecks className="w-4 h-4 text-violet-400" />
                    <span>📝 Key Points to Remember</span>
                  </div>
                  <ul className="space-y-1.5 pt-1">
                    {guide.keyPoints.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-violet-400 mt-1.5 shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* SECTION E: 🔗 Connect With Candidate's Answer */}
              {candidateAnswer && (
                <div className="space-y-3 bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                  <div className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
                    <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Connecting With Your Submitted Answer</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {/* What you got right */}
                    <div className="space-y-1.5 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                      <div className="font-semibold text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>What You Got Right</span>
                      </div>
                      <ul className="space-y-1 text-slate-300">
                        {(guide.whatYouGotRight && guide.whatYouGotRight.length > 0
                          ? guide.whatYouGotRight
                          : strengths.length > 0
                          ? strengths
                          : ['Attempted to address the core topic']).map((item, idx) => (
                          <li key={idx} className="leading-snug">• {item}</li>
                        ))}
                      </ul>
                    </div>

                    {/* What was missed */}
                    <div className="space-y-1.5 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                      <div className="font-semibold text-amber-400 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>What You Missed / To Add</span>
                      </div>
                      <ul className="space-y-1 text-slate-300">
                        {(guide.whatYouMissed && guide.whatYouMissed.length > 0
                          ? guide.whatYouMissed
                          : missingConcepts.length > 0
                          ? missingConcepts
                          : ['Specific keywords, mechanisms, or concrete code syntax']).map((item, idx) => (
                          <li key={idx} className="leading-snug">• {item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {guide.betterInterviewAnswer && (
                    <div className="pt-2">
                      <span className="text-[11px] font-semibold text-indigo-300 block mb-1">
                        🌟 Polished Revision for Your Answer:
                      </span>
                      <p className="text-xs text-slate-300 p-2.5 rounded-lg bg-indigo-950/30 border border-indigo-500/20 leading-relaxed italic">
                        "{guide.betterInterviewAnswer}"
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Note on multiple correct answers */}
              <div className="text-[11px] text-slate-400 italic text-center pt-1 border-t border-slate-800/80">
                ✨ Different technically correct explanations and perspectives are always valid and rewarded. Use this guide to sharpen your interview delivery.
              </div>

            </div>
          ) : (
            <div className="text-center py-6 text-slate-400 text-xs">
              Unable to load the learning guide for this question. Please try toggling again.
            </div>
          )}

        </div>
      )}
    </div>
  );
};
export default ShowAnswerSection;
