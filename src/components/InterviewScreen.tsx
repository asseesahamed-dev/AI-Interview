import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Clock, 
  Send, 
  SkipForward, 
  LogOut, 
  Volume2, 
  Square, 
  Mic, 
  Sparkles, 
  BrainCircuit, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight,
  Award,
  AlertCircle,
  Lightbulb,
  BookOpen,
  Loader2,
  Info,
  Code2,
  Copy,
  Check
} from 'lucide-react';
import { Interview, Question, User, LearningGuide } from '../types';

interface InterviewScreenProps {
  interview: Interview;
  user: User;
  onAnswerSubmit: (interviewId: number, questionId: number, answerText: string) => Promise<any>;
  onComplete: (interviewId: number) => Promise<void>;
  onExit: () => void;
}

export const InterviewScreen: React.FC<InterviewScreenProps> = ({
  interview,
  user,
  onAnswerSubmit,
  onComplete,
  onExit
}) => {
  // Explicit current question index state for robust interview progression
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(() => {
    const unansweredIdx = interview.questions.findIndex(q => !q.answer);
    return unansweredIdx !== -1 ? unansweredIdx : 0;
  });

  const currentQuestion: Question = interview.questions[currentQuestionIndex] || interview.questions[0];

  const [answerText, setAnswerText] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [lastEvaluation, setLastEvaluation] = useState<any>(currentQuestion?.answer || null);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  // FEATURE 2: Text-to-Speech (AI Interviewer Reads Questions Aloud)
  const [isSpeaking, setIsSpeaking] = useState(false);

  // FEATURE 1: Voice Dictation for Candidate Answers
  // States: 'idle' | 'recording' | 'captured'
  const [voiceStatus, setVoiceStatus] = useState<'idle' | 'recording' | 'captured'>('idle');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isVoiceSupported, setIsVoiceSupported] = useState(true);

  const recognitionRef = useRef<any>(null);
  const baseTextRef = useRef<string>('');

  // FEATURE: Show Answer Learning Guide
  const [showAnswer, setShowAnswer] = useState(false);
  const [learningGuide, setLearningGuide] = useState<LearningGuide | null>(currentQuestion?.answer?.learningGuide || null);
  const [isLoadingGuide, setIsLoadingGuide] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);

  // Check Speech Recognition browser support on mount
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsVoiceSupported(false);
    }
  }, []);

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsElapsed(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Reset interview state when a new interview ID is opened
  useEffect(() => {
    setCurrentQuestionIndex(0);
    setLastEvaluation(null);
    setAnswerText('');
    setVoiceStatus('idle');
    setVoiceError(null);
    setShowAnswer(false);
    setLearningGuide(null);
    setCodeCopied(false);
    stopReading();
    stopVoiceInput();
  }, [interview.id]);

  // Sync lastEvaluation when currentQuestion changes & reset speech/voice
  useEffect(() => {
    stopReading();
    stopVoiceInput();
    setVoiceStatus('idle');
    setVoiceError(null);
    setShowAnswer(false);
    setCodeCopied(false);

    if (currentQuestion?.answer) {
      setLastEvaluation(currentQuestion.answer);
      setAnswerText(currentQuestion.answer.answerText || '');
      setLearningGuide(currentQuestion.answer.learningGuide || null);
    } else {
      setLastEvaluation(null);
      setAnswerText('');
      setLearningGuide(null);
    }
  }, [currentQuestionIndex]);

  // Cleanup speech & mic on unmount
  useEffect(() => {
    return () => {
      stopReading();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          // ignore
        }
      }
    };
  }, []);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  // =========================================================================
  // FEATURE 2 — AI INTERVIEWER READS QUESTIONS ALOUD (TEXT-TO-SPEECH)
  // =========================================================================

  /**
   * Reads the current interview question aloud using the browser SpeechSynthesis API.
   * Selects a natural English voice if available and handles audio events gracefully.
   */
  const readQuestion = () => {
    if (!('speechSynthesis' in window)) {
      console.warn('SpeechSynthesis is not supported in this browser.');
      return;
    }

    // Cancel any existing speech first
    window.speechSynthesis.cancel();

    // If candidate is recording voice dictation, stop dictation first
    if (voiceStatus === 'recording') {
      stopVoiceInput();
    }

    const utterance = new SpeechSynthesisUtterance(currentQuestion.questionText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.lang = 'en-US';

    // Pick a natural English voice if available in the browser
    const voices = window.speechSynthesis.getVoices();
    const naturalVoice = voices.find(
      v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Daniel') || v.name.includes('US') || v.name.includes('UK'))
    ) || voices.find(v => v.lang.startsWith('en'));

    if (naturalVoice) {
      utterance.voice = naturalVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  /**
   * Stops reading the question aloud immediately.
   */
  const stopReading = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  /**
   * Toggles question reading state between normal ("🔊 Listen") and speaking ("⏹ Stop").
   */
  const toggleSpeech = () => {
    if (isSpeaking) {
      stopReading();
    } else {
      readQuestion();
    }
  };

  // =========================================================================
  // FEATURE 1 — VOICE DICTATION FOR CANDIDATE ANSWERS (SPEECH-TO-TEXT)
  // =========================================================================

  /**
   * Initiates browser speech recognition for voice dictation.
   * Requests microphone permission, shows "🎤 Listening..." state,
   * and streams recognized text directly into the answer textarea.
   */
  const startVoiceInput = async () => {
    setVoiceError(null);

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsVoiceSupported(false);
      setVoiceError("Voice input isn't supported in this browser. Please use Chrome or another supported browser.");
      return;
    }

    // Stop question reader if it is speaking
    if (isSpeaking) {
      stopReading();
    }

    // Stop existing instance if running
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {
        // ignore
      }
    }

    // Explicitly prompt for mic permission via getUserMedia if available
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Immediately release tracks after confirming permission
        stream.getTracks().forEach(track => track.stop());
      } catch (permissionErr: any) {
        const errName = permissionErr?.name || '';
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          setVoiceError('Microphone permission was denied. Please allow microphone access in your browser settings to speak your answer.');
        } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
          setVoiceError('No microphone was found on your device. You can type your answer in the box below.');
        } else {
          setVoiceError("Unable to access microphone. Please ensure microphone access is permitted in your browser.");
        }
        setVoiceStatus('idle');
        return;
      }
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      // Keep snapshot of current answer text so interim speech results smoothly append
      baseTextRef.current = answerText;

      recognition.onstart = () => {
        setVoiceStatus('recording');
        setVoiceError(null);
      };

      recognition.onresult = (event: any) => {
        handleSpeechResult(event);
      };

      recognition.onerror = (event: any) => {
        handleSpeechError(event);
      };

      recognition.onend = () => {
        setVoiceStatus(prev => (prev === 'recording' ? 'captured' : prev));
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch (err: any) {
      handleSpeechError(err);
    }
  };

  /**
   * Stops active speech recognition and marks status as voice captured.
   */
  const stopVoiceInput = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
    }
    setVoiceStatus(prev => (prev === 'recording' ? 'captured' : prev));
  };

  /**
   * Handles incoming speech recognition transcripts (interim and final).
   * Appends speech text into the textarea without overwriting what the candidate already typed.
   */
  const handleSpeechResult = (event: any) => {
    let sessionTranscript = '';
    for (let i = 0; i < event.results.length; i++) {
      sessionTranscript += event.results[i][0].transcript;
    }

    const base = baseTextRef.current.trim();
    const spoken = sessionTranscript.trim();
    const updated = base ? `${base} ${spoken}` : spoken;

    setAnswerText(updated);
    setVoiceStatus('recording');
  };

  /**
   * Handles speech recognition errors gracefully.
   */
  const handleSpeechError = (event: any) => {
    const errorType = event?.error || event?.message || '';

    // Ignore benign non-fatal events (silence pause or user abort)
    if (errorType === 'no-speech' || errorType === 'aborted') {
      return;
    }

    if (errorType === 'not-allowed' || errorType === 'permission-denied') {
      setVoiceError('Microphone permission was denied. Please allow microphone access in your browser settings.');
      setVoiceStatus('idle');
    } else if (errorType === 'audio-capture') {
      setVoiceError('No microphone was detected. Please ensure a microphone is connected.');
      setVoiceStatus('idle');
    } else if (errorType === 'network') {
      setVoiceError('Network connection issue with speech service. You can continue typing your answer.');
      setVoiceStatus('idle');
    } else if (errorType) {
      setVoiceError("Voice input isn't supported in this browser. Please use Chrome or another supported browser.");
      setVoiceStatus('idle');
    }
  };

  // =========================================================================
  // SUBMISSION & NAVIGATION
  // =========================================================================

  const handleSubmit = async () => {
    if (!answerText.trim()) return;
    setIsEvaluating(true);
    setShowAnswer(false);
    stopReading();
    stopVoiceInput();

    try {
      const res = await onAnswerSubmit(interview.id, currentQuestion.id, answerText);
      if (res && res.evaluation) {
        setLastEvaluation(res.evaluation);
        if (res.evaluation.learningGuide) {
          setLearningGuide(res.evaluation.learningGuide);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleSkip = async () => {
    setIsEvaluating(true);
    setShowAnswer(false);
    stopReading();
    stopVoiceInput();

    try {
      const res = await onAnswerSubmit(interview.id, currentQuestion.id, '[Candidate chose to skip this question]');
      if (res && res.evaluation) {
        setLastEvaluation(res.evaluation);
        if (res.evaluation.learningGuide) {
          setLearningGuide(res.evaluation.learningGuide);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleToggleShowAnswer = async () => {
    if (showAnswer) {
      setShowAnswer(false);
      return;
    }

    // If learningGuide is already loaded in state, display immediately
    if (learningGuide) {
      setShowAnswer(true);
      return;
    }

    // If learningGuide is on lastEvaluation, display immediately
    if (lastEvaluation?.learningGuide) {
      setLearningGuide(lastEvaluation.learningGuide);
      setShowAnswer(true);
      return;
    }

    // Otherwise fetch/generate from API
    setIsLoadingGuide(true);
    try {
      const resp = await fetch(`/api/interviews/${interview.id}/questions/${currentQuestion.id}/show-answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answerText })
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.learningGuide) {
          setLearningGuide(data.learningGuide);
        }
      }
    } catch (e) {
      console.error('Failed to load show-answer learning guide:', e);
    } finally {
      setIsLoadingGuide(false);
      setShowAnswer(true);
    }
  };

  const handleCopyCode = (code: string) => {
    if (!navigator?.clipboard) return;
    navigator.clipboard.writeText(code);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const isLast = (currentQuestionIndex + 1 >= interview.totalQuestions) && !!currentQuestion.answer;

  const handleNextOrFinish = async () => {
    if (isLast) {
      setIsEvaluating(true);
      stopReading();
      stopVoiceInput();
      await onComplete(interview.id);
      setIsEvaluating(false);
    } else {
      stopReading();
      stopVoiceInput();
      setLastEvaluation(null);
      setAnswerText('');
      setVoiceStatus('idle');
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const isCompleted = isLast && !!lastEvaluation;
  const progressPercent = Math.round(((currentQuestionIndex + (lastEvaluation ? 1 : 0)) / interview.totalQuestions) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/20">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-sm sm:text-base">InterviewAI Active Session</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Live
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {interview.role} • {interview.interviewType} Interview
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300">
            <Clock className="w-4 h-4 text-indigo-400" />
            <span>{formatTimer(secondsElapsed)}</span>
          </div>

          <button
            onClick={() => {
              stopReading();
              stopVoiceInput();
              onExit();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 border border-slate-800 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>End Interview</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Column (Candidate & Progress) & Center Column (Interviewer & Answer) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Candidate & Interview Status (4 Cols) */}
        <div className="lg:col-span-4 space-y-5">
          
          {/* Candidate Card */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Candidate Information</h4>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-sm text-white shadow">
                {user.name.charAt(0)}
              </div>
              <div className="overflow-hidden">
                <h3 className="text-sm font-bold text-white truncate">{user.name}</h3>
                <p className="text-xs text-slate-400 truncate">{user.email}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Target Role</span>
                <span className="text-white font-medium">{interview.role}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Current Difficulty</span>
                <span className={`px-2 py-0.5 rounded font-semibold text-[11px] ${
                  interview.currentDifficulty === 'Advanced'
                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    : interview.currentDifficulty === 'Intermediate'
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                }`}>
                  {interview.currentDifficulty}
                </span>
              </div>
            </div>
          </div>

          {/* Progress Tracker Card */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Question Tracker</h4>
              <span className="text-xs font-mono font-bold text-indigo-400">
                {currentQuestionIndex + 1} / {interview.totalQuestions}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-full transition-all duration-500" 
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Start</span>
                <span>{progressPercent}% Complete</span>
                <span>Final Report</span>
              </div>
            </div>

            {/* Questions Step List */}
            <div className="space-y-2 pt-2">
              {Array.from({ length: interview.totalQuestions }).map((_, idx) => {
                const q = interview.questions[idx];
                const isCurrent = idx === currentQuestionIndex;
                const isAnswered = q && !!q.answer;
                return (
                  <div
                    key={idx}
                    className={`flex items-center justify-between p-2.5 rounded-xl text-xs transition-all ${
                      isCurrent
                        ? 'bg-indigo-600/15 border border-indigo-500/40 text-white font-medium'
                        : isAnswered
                        ? 'bg-slate-950/60 border border-slate-800 text-slate-300'
                        : 'bg-slate-950/30 text-slate-500 border border-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono ${
                        isCurrent
                          ? 'bg-indigo-600 text-white font-bold'
                          : isAnswered
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-slate-800 text-slate-500'
                      }`}>
                        {idx + 1}
                      </span>
                      <span className="truncate max-w-[170px]">
                        {q ? q.topic : `Question ${idx + 1}`}
                      </span>
                    </div>
                    {isAnswered && (
                      <span className="text-[11px] font-mono text-emerald-400 font-bold">
                        {q.answer?.overallScore ? `${q.answer.overallScore}/10` : '✓'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Adaptive Logic Hint Card */}
          <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-indigo-300 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-indigo-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Adaptive Difficulty Engine Active</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Score ≥ 8.0 advances questions to deeper architecture. The AI calibrates questions to identify your knowledge boundaries.
            </p>
          </div>

        </div>

        {/* CENTER COLUMN: AI Interviewer & Answer Panel (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* AI INTERVIEWER CARD WITH TEXT-TO-SPEECH */}
          <div className="relative rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-indigo-500/30 p-6 sm:p-8 shadow-xl space-y-6">
            
            {/* Top Bar inside card */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
                    <Bot className="w-6 h-6 animate-pulse" />
                  </div>
                  <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-900 rounded-full" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-base text-white">AI Technical Interviewer</h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      Gemini 3.8
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">Assessing: <strong className="text-slate-200">{currentQuestion.topic}</strong></p>
                </div>
              </div>

              {/* FEATURE 2: Speaker Button (Normal: "🔊 Listen", Speaking: "⏹ Stop") */}
              <button
                type="button"
                onClick={toggleSpeech}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer shadow-sm ${
                  isSpeaking
                    ? 'bg-rose-600 text-white border-rose-500 hover:bg-rose-500 animate-pulse'
                    : 'bg-indigo-600/15 border-indigo-500/40 text-indigo-300 hover:bg-indigo-600/25 hover:text-white'
                }`}
                title={isSpeaking ? 'Stop reading question' : 'Read question aloud'}
              >
                {isSpeaking ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>⏹ Stop</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-indigo-400" />
                    <span>🔊 Listen</span>
                  </>
                )}
              </button>
            </div>

            {/* Question Text */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono text-indigo-400 font-bold uppercase tracking-wider">
                  Question {currentQuestion.questionNumber} of {interview.totalQuestions}
                </span>
                <span className="text-[11px] text-slate-400">
                  Difficulty: <span className="font-semibold text-slate-200">{currentQuestion.difficulty}</span>
                </span>
              </div>
              <p className="text-lg sm:text-xl font-bold text-white leading-relaxed">
                "{currentQuestion.questionText}"
              </p>
            </div>

          </div>

          {/* EVALUATION RESULT PANEL (If evaluated) */}
          {lastEvaluation && (
            <div className="rounded-3xl bg-slate-900/90 border border-indigo-500/40 p-6 sm:p-7 shadow-2xl space-y-5 animate-in fade-in slide-in-from-top-4 duration-300">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">Evaluation Completed</h4>
                    <p className="text-xs text-slate-400">Multidimensional rubric grading by Gemini</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-medium">Overall Score:</span>
                  <span className="text-lg font-extrabold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-xl border border-emerald-500/30">
                    {lastEvaluation.overallScore} <span className="text-xs text-slate-400 font-normal">/ 10</span>
                  </span>
                </div>
              </div>

              {/* 4 Category Meters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <div className="text-[11px] text-slate-400">Correctness</div>
                  <div className="text-base font-bold text-white font-mono mt-0.5">{lastEvaluation.correctness}/10</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <div className="text-[11px] text-slate-400">Tech Depth</div>
                  <div className="text-base font-bold text-indigo-400 font-mono mt-0.5">{lastEvaluation.technicalDepth}/10</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <div className="text-[11px] text-slate-400">Relevance</div>
                  <div className="text-base font-bold text-cyan-400 font-mono mt-0.5">{lastEvaluation.relevance}/10</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <div className="text-[11px] text-slate-400">Communication</div>
                  <div className="text-base font-bold text-violet-400 font-mono mt-0.5">{lastEvaluation.communication}/10</div>
                </div>
              </div>

              {/* Feedback Text */}
              <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 whitespace-pre-line">
                <strong className="text-indigo-400 block mb-1">Interviewer Feedback:</strong>
                {lastEvaluation.feedback}
              </div>

              {/* Model / Recommended Explanation if available */}
              {lastEvaluation.modelAnswer && (
                <div className="text-xs text-slate-300 leading-relaxed bg-indigo-950/20 p-3.5 rounded-xl border border-indigo-500/30">
                  <strong className="text-indigo-300 flex items-center gap-1.5 mb-1 font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    Recommended / Model Explanation:
                  </strong>
                  <p className="text-slate-300">{lastEvaluation.modelAnswer}</p>
                </div>
              )}

              {/* Strengths, Missing Concepts & Incorrect Points Pills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                {lastEvaluation.strengths && lastEvaluation.strengths.length > 0 && (
                  <div className="space-y-2">
                    <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> What You Got Right
                    </span>
                    <ul className="space-y-1">
                      {lastEvaluation.strengths.map((s: string, idx: number) => (
                        <li key={idx} className="p-2 rounded-lg bg-emerald-500/10 text-slate-200 border border-emerald-500/20">
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {lastEvaluation.missingConcepts && lastEvaluation.missingConcepts.length > 0 && (
                  <div className="space-y-2">
                    <span className="font-semibold text-amber-400 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" /> What Was Missing
                    </span>
                    <ul className="space-y-1">
                      {lastEvaluation.missingConcepts.map((m: string, idx: number) => (
                        <li key={idx} className="p-2 rounded-lg bg-amber-500/10 text-slate-200 border border-amber-500/20">
                          {m}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {lastEvaluation.incorrectPoints && lastEvaluation.incorrectPoints.length > 0 && (
                  <div className="space-y-2">
                    <span className="font-semibold text-rose-400 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" /> Incorrect Points
                    </span>
                    <ul className="space-y-1">
                      {lastEvaluation.incorrectPoints.map((ic: string, idx: number) => (
                        <li key={idx} className="p-2 rounded-lg bg-rose-500/10 text-rose-200 border border-rose-500/20">
                          {ic}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Show Answer & Next Question Bar */}
              <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleToggleShowAnswer}
                  disabled={isLoadingGuide}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer border ${
                    showAnswer
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                      : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold border-amber-400 shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30'
                  }`}
                >
                  {isLoadingGuide ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                      <span>Loading Explanation...</span>
                    </>
                  ) : showAnswer ? (
                    <>
                      <Lightbulb className="w-4 h-4 text-amber-300" />
                      <span>Hide Answer ▲</span>
                    </>
                  ) : (
                    <>
                      <span className="text-sm">💡</span>
                      <span>Show Answer</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleNextOrFinish}
                  className="px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{isCompleted ? 'View Final Interview Report 🎉' : 'Next Question →'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* EXPANDED SHOW ANSWER LEARNING VIEW */}
              {showAnswer && (
                <div className="rounded-2xl bg-slate-950/95 border border-amber-500/35 p-5 sm:p-6 space-y-5 animate-in fade-in slide-in-from-top-3 duration-300 shadow-2xl shadow-amber-950/20">
                  
                  {/* Header Title with Difficulty Badge */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/25">
                        <Lightbulb className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          Show Answer &amp; Learning Breakdown
                          <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            {currentQuestion.difficulty} Level
                          </span>
                        </h4>
                        <p className="text-[11px] text-slate-400">Specially crafted for: &quot;{currentQuestion.questionText}&quot;</p>
                      </div>
                    </div>
                  </div>

                  {isLoadingGuide && !learningGuide ? (
                    <div className="py-8 flex flex-col items-center justify-center gap-3 text-slate-400 text-xs">
                      <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
                      <span>Generating comprehensive learning explanation and model answer...</span>
                    </div>
                  ) : learningGuide ? (
                    <>
                      {/* Section A: 📚 Concept Explanation */}
                      <div className="space-y-2 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                        <div className="flex items-center justify-between">
                          <h5 className="text-xs font-bold text-amber-300 flex items-center gap-1.5 uppercase tracking-wide">
                            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                            <span>📚 Concept Explanation</span>
                          </h5>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {currentQuestion.difficulty} depth
                          </span>
                        </div>
                        <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">
                          {learningGuide.conceptExplanation}
                        </p>
                      </div>

                      {/* Section B: 🎯 Perfect Interview Answer */}
                      <div className="space-y-2 bg-gradient-to-br from-indigo-950/40 via-purple-950/20 to-slate-950/40 p-4 sm:p-5 rounded-xl border border-indigo-500/30">
                        <div className="flex items-center justify-between">
                          <h5 className="text-xs font-bold text-indigo-300 flex items-center gap-1.5 uppercase tracking-wide">
                            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                            <span>🎯 Perfect Interview Answer</span>
                          </h5>
                          <span className="text-[10px] text-indigo-300 bg-indigo-500/15 px-2 py-0.5 rounded-full border border-indigo-500/30">
                            Natural spoken delivery
                          </span>
                        </div>
                        <div className="bg-slate-950/80 p-3.5 rounded-lg border border-indigo-500/20">
                          <p className="text-xs text-slate-200 leading-relaxed italic font-sans">
                            &ldquo;{learningGuide.perfectAnswer}&rdquo;
                          </p>
                        </div>
                      </div>

                      {/* Section C: 💻 Example */}
                      {learningGuide.exampleCode && (
                        <div className="space-y-2 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                          <div className="flex items-center justify-between">
                            <h5 className="text-xs font-bold text-cyan-300 flex items-center gap-1.5 uppercase tracking-wide">
                              <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                              <span>💻 Example</span>
                            </h5>
                            <button
                              type="button"
                              onClick={() => handleCopyCode(learningGuide.exampleCode || '')}
                              className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
                            >
                              {codeCopied ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span className="text-emerald-400">Copied!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="text-xs text-emerald-300 bg-slate-950 p-3.5 rounded-lg border border-slate-800 font-mono overflow-x-auto leading-relaxed">
                            <code>{learningGuide.exampleCode}</code>
                          </pre>
                          {learningGuide.exampleExplanation && (
                            <p className="text-[11px] text-slate-400 leading-normal pt-0.5">
                              {learningGuide.exampleExplanation}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Section D: 📝 Key Points to Remember */}
                      {learningGuide.keyPoints && learningGuide.keyPoints.length > 0 && (
                        <div className="space-y-2 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                          <h5 className="text-xs font-bold text-emerald-300 flex items-center gap-1.5 uppercase tracking-wide">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>📝 Key Points to Remember</span>
                          </h5>
                          <ul className="space-y-1.5 pt-0.5">
                            {learningGuide.keyPoints.map((point: string, idx: number) => (
                              <li key={idx} className="text-xs text-slate-200 flex items-start gap-2">
                                <span className="text-emerald-400 font-bold text-sm leading-none mt-0.5">•</span>
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Section E: 🤝 Connect with Candidate's Answer */}
                      <div className="space-y-3 bg-slate-900/70 p-4 sm:p-5 rounded-xl border border-slate-800">
                        <h5 className="text-xs font-bold text-violet-300 flex items-center gap-1.5 uppercase tracking-wide">
                          <span>🤝 Connect with Your Answer</span>
                        </h5>

                        {/* Candidate's Original Answer */}
                        <div className="space-y-1">
                          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Your Answer:
                          </span>
                          <p className="text-xs text-slate-300 bg-slate-950 p-3 rounded-lg border border-slate-800 italic leading-relaxed">
                            {learningGuide.candidateAnswer || answerText || '[No answer submitted]'}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {/* What You Got Right */}
                          <div className="space-y-1.5 bg-emerald-950/20 p-3.5 rounded-lg border border-emerald-500/25">
                            <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> What You Got Right:
                            </span>
                            <ul className="space-y-1">
                              {(learningGuide.whatYouGotRight && learningGuide.whatYouGotRight.length > 0
                                ? learningGuide.whatYouGotRight
                                : ['Addressed the question prompt directly']).map((item: string, i: number) => (
                                <li key={i} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                                  <span className="text-emerald-400">•</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* What You Missed */}
                          <div className="space-y-1.5 bg-amber-950/20 p-3.5 rounded-lg border border-amber-500/25">
                            <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" /> What You Missed:
                            </span>
                            <ul className="space-y-1">
                              {(learningGuide.whatYouMissed && learningGuide.whatYouMissed.length > 0
                                ? learningGuide.whatYouMissed
                                : ['Production edge cases or deeper mechanics']).map((item: string, i: number) => (
                                <li key={i} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                                  <span className="text-amber-400">•</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Better Interview Answer */}
                        {learningGuide.betterInterviewAnswer && (
                          <div className="space-y-1 bg-violet-950/20 p-3.5 rounded-lg border border-violet-500/30 mt-2">
                            <span className="text-[11px] font-bold text-violet-300 flex items-center gap-1">
                              <Sparkles className="w-3 h-3" /> Better Interview Answer:
                            </span>
                            <p className="text-xs text-slate-200 italic leading-relaxed">
                              &ldquo;{learningGuide.betterInterviewAnswer}&rdquo;
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Section F: Pedagogical Note on Flexible Grading */}
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2.5">
                        <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">
                          <strong className="text-slate-200">Interview Tip:</strong> The &quot;Perfect Interview Answer&quot; is an educational benchmark. You do not need to memorize or recite it word-for-word—different technically accurate responses and personal styles are always awarded full marks!
                        </span>
                      </div>
                    </>
                  ) : null}

                </div>
              )}

            </div>
          )}

          {/* ANSWER INPUT AREA (When not yet evaluated) */}
          {!lastEvaluation && (
            <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 sm:p-7 shadow-xl space-y-4">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <span>Candidate Response</span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    ({answerText.trim().split(/\s+/).filter(Boolean).length} words • {answerText.length} chars)
                  </span>
                </label>

                {/* FEATURE 1: VOICE DICTATION CONTROLS NEXT TO TEXTAREA */}
                <div className="flex items-center gap-2">
                  {voiceStatus === 'idle' && (
                    <button
                      type="button"
                      onClick={startVoiceInput}
                      disabled={isEvaluating}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600/15 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-600 hover:text-white transition-all cursor-pointer disabled:opacity-40"
                      title="Speak answer using browser speech-to-text"
                    >
                      <Mic className="w-3.5 h-3.5 text-indigo-400" />
                      <span>🎤 Speak Answer</span>
                    </button>
                  )}

                  {voiceStatus === 'recording' && (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/15 border border-rose-500/40 text-rose-300 animate-pulse">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                        <span>🔴 Listening...</span>
                      </div>
                      <button
                        type="button"
                        onClick={stopVoiceInput}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer"
                        title="Stop recording"
                      >
                        <Square className="w-3 h-3 fill-current" />
                        <span>Stop</span>
                      </button>
                    </div>
                  )}

                  {voiceStatus === 'captured' && (
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>✓ Voice captured</span>
                      </span>
                      <button
                        type="button"
                        onClick={startVoiceInput}
                        disabled={isEvaluating}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer"
                        title="Speak more to append to answer"
                      >
                        <Mic className="w-3 h-3 text-indigo-400" />
                        <span>Speak more</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Browser Unsupported or Permission Error Banner */}
              {(!isVoiceSupported || voiceError) && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs flex items-start gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <span>{voiceError || "Voice input isn't supported in this browser. Please use Chrome or another supported browser."}</span>
                  </div>
                  {voiceError && (
                    <button
                      type="button"
                      onClick={() => setVoiceError(null)}
                      className="text-slate-400 hover:text-white text-xs font-bold px-1"
                    >
                      ✕
                    </button>
                  )}
                </div>
              )}

              {/* Recording indicator hint */}
              {voiceStatus === 'recording' && (
                <div className="flex items-center justify-between text-[11px] text-slate-400 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
                  <span className="flex items-center gap-2 text-rose-400 font-medium">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                    Speak clearly into your microphone. Words will appear automatically in the text area below.
                  </span>
                  <span className="text-slate-400 hidden sm:inline">Click Stop when finished.</span>
                </div>
              )}

              {/* Textarea */}
              <div className="relative">
                <textarea
                  rows={7}
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Type your structured answer here, or click '🎤 Speak Answer' to dictate with voice. Cover definitions, internal working, complexities, and real-world trade-offs..."
                  disabled={isEvaluating}
                  className={`w-full p-4 bg-slate-950 border rounded-2xl text-sm sm:text-base text-white placeholder-slate-500 focus:outline-none leading-relaxed font-sans transition-all resize-y ${
                    voiceStatus === 'recording'
                      ? 'border-rose-500/60 shadow-lg shadow-rose-950/20'
                      : 'border-slate-800 focus:border-indigo-500'
                  }`}
                />
              </div>

              {/* Voice Review Hint */}
              {voiceStatus === 'captured' && (
                <p className="text-[11px] text-slate-400">
                  💡 <em>You can review and edit the transcribed text in the box above before submitting your answer.</em>
                </p>
              )}

              {/* Loading State Banner */}
              {isEvaluating && (
                <div className="p-4 rounded-2xl bg-indigo-950/60 border border-indigo-500/40 flex items-center justify-center gap-3 text-indigo-300 text-sm animate-pulse">
                  <BrainCircuit className="w-5 h-5 animate-spin" />
                  <span className="font-semibold">AI is evaluating your answer and calibrating difficulty...</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleSkip}
                    disabled={isEvaluating}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-950 hover:bg-slate-800 border border-slate-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    <span>Skip Question</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAnswerText('');
                      setVoiceStatus('idle');
                    }}
                    disabled={isEvaluating || !answerText}
                    className="px-3 py-2.5 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-300 transition-colors cursor-pointer disabled:opacity-30"
                  >
                    Clear
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isEvaluating || !answerText.trim()}
                  className="w-full sm:w-auto px-7 py-3 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Answer</span>
                </button>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
};
