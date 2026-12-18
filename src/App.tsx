import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { StartInterview } from './components/StartInterview';
import { InterviewScreen } from './components/InterviewScreen';
import { InterviewReport } from './components/InterviewReport';
import { InterviewHistory } from './components/InterviewHistory';
import { PerformanceAnalytics } from './components/PerformanceAnalytics';
import { AuthModal } from './components/AuthModal';
import { JavaArchitectureModal } from './components/JavaArchitectureModal';
import { User, Interview, PerformanceData } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<string>('landing');
  const [user, setUser] = useState<User | null>({
    id: 1,
    name: 'Alex Rivera',
    email: 'alex@interviewai.dev',
    targetRole: 'Senior Java Backend Engineer'
  });
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isArchOpen, setIsArchOpen] = useState(false);

  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [activeInterview, setActiveInterview] = useState<Interview | null>(null);
  const [performance, setPerformance] = useState<PerformanceData | null>(null);
  const [loading, setLoading] = useState(false);

  // Fetch interviews and performance upon mount
  const fetchInterviews = async () => {
    try {
      const res = await fetch('/api/interviews');
      if (res.ok) {
        const data = await res.json();
        setInterviews(data);
      }
    } catch (err) {
      console.error('Failed to fetch interviews:', err);
    }
  };

  const fetchPerformance = async () => {
    try {
      const res = await fetch('/api/performance');
      if (res.ok) {
        const data = await res.json();
        setPerformance(data);
      }
    } catch (err) {
      console.error('Failed to fetch performance:', err);
    }
  };

  useEffect(() => {
    fetchInterviews();
    fetchPerformance();
  }, []);

  // Handle Starting a New Interview
  const handleStartInterview = async (config: {
    role: string;
    interviewType: string;
    difficulty: string;
    totalQuestions: number;
    mode: string;
  }) => {
    setLoading(true);
    try {
      const res = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      if (!res.ok) throw new Error('Failed to start interview');
      const newInterview: Interview = await res.json();
      setActiveInterview(newInterview);
      setInterviews(prev => [newInterview, ...prev]);
      setCurrentView('interview');
    } catch (err) {
      console.error(err);
      alert('Error launching interview. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Submitting Answer for Question
  const handleAnswerSubmit = async (interviewId: number, questionId: number, answerText: string) => {
    const res = await fetch(`/api/interviews/${interviewId}/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId, answerText })
    });
    if (!res.ok) throw new Error('Failed to submit answer');
    const data = await res.json();

    // Update active interview state with new question and answer
    if (data.interview) {
      setActiveInterview(data.interview);
      setInterviews(prev => prev.map(i => i.id === interviewId ? data.interview : i));
    }
    return data;
  };

  // Complete Interview
  const handleCompleteInterview = async (interviewId: number) => {
    try {
      const res = await fetch(`/api/interviews/${interviewId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!res.ok) throw new Error('Failed to complete interview');
      const completed: Interview = await res.json();
      setActiveInterview(completed);
      setInterviews(prev => prev.map(i => i.id === interviewId ? completed : i));
      fetchPerformance();
      setCurrentView('report');
    } catch (err) {
      console.error(err);
    }
  };

  // View Past Interview Report
  const handleViewInterview = async (id: number) => {
    try {
      const res = await fetch(`/api/interviews/${id}`);
      if (res.ok) {
        const data = await res.json();
        setActiveInterview(data);
        if (data.status === 'COMPLETED') {
          setCurrentView('report');
        } else {
          setCurrentView('interview');
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      
      {/* Top Navigation */}
      <Navbar
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={() => {
          setUser(null);
          setCurrentView('landing');
        }}
        onOpenArch={() => setIsArchOpen(true)}
      />

      {/* Main View Router */}
      <main className="flex-1">
        {currentView === 'landing' && (
          <LandingPage
            onStart={() => {
              if (!user) {
                setIsAuthOpen(true);
              } else {
                setCurrentView('start-interview');
              }
            }}
            onViewDemo={() => {
              setCurrentView('dashboard');
            }}
            onOpenArch={() => setIsArchOpen(true)}
          />
        )}

        {currentView === 'dashboard' && user && (
          <Dashboard
            user={user}
            interviews={interviews}
            performance={performance}
            onStartInterview={() => setCurrentView('start-interview')}
            onViewInterview={handleViewInterview}
            onNavigate={(v) => setCurrentView(v)}
          />
        )}

        {currentView === 'start-interview' && (
          <StartInterview
            onStart={handleStartInterview}
            loading={loading}
          />
        )}

        {currentView === 'interview' && activeInterview && user && (
          <InterviewScreen
            interview={activeInterview}
            user={user}
            onAnswerSubmit={handleAnswerSubmit}
            onComplete={handleCompleteInterview}
            onExit={() => setCurrentView('dashboard')}
          />
        )}

        {currentView === 'report' && activeInterview && (
          <InterviewReport
            interview={activeInterview}
            onRetry={() => setCurrentView('start-interview')}
            onDashboard={() => {
              fetchInterviews();
              fetchPerformance();
              setCurrentView('dashboard');
            }}
          />
        )}

        {currentView === 'history' && (
          <InterviewHistory
            interviews={interviews}
            onViewInterview={handleViewInterview}
            onStartNew={() => setCurrentView('start-interview')}
          />
        )}

        {currentView === 'performance' && (
          <PerformanceAnalytics
            performance={performance}
          />
        )}
      </main>

      {/* Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(newUser) => {
          setUser(newUser);
          fetchInterviews();
          fetchPerformance();
          setCurrentView('dashboard');
        }}
      />

      <JavaArchitectureModal
        isOpen={isArchOpen}
        onClose={() => setIsArchOpen(false)}
      />

    </div>
  );
}
