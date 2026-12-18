import React from 'react';
import { 
  Bot, 
  PlusCircle, 
  BarChart3, 
  Trophy, 
  Target, 
  CheckCircle2, 
  ArrowRight, 
  Clock, 
  Calendar,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { User, Interview, PerformanceData } from '../types';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface DashboardProps {
  user: User;
  interviews: Interview[];
  performance: PerformanceData | null;
  onStartInterview: () => void;
  onViewInterview: (id: number) => void;
  onNavigate: (view: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  user,
  interviews,
  performance,
  onStartInterview,
  onViewInterview,
  onNavigate
}) => {
  const completedInterviews = interviews.filter(i => i.status === 'COMPLETED');
  const recentInterviews = interviews.slice(0, 5);

  const completedCount = completedInterviews.length;
  const avgScore = performance?.averageScore ?? (completedCount > 0 
    ? Math.round(completedInterviews.reduce((acc, i) => acc + i.score, 0) / completedCount) 
    : 0);
  const bestScore = performance?.bestScore ?? (completedCount > 0 
    ? Math.max(...completedInterviews.map(i => i.score)) 
    : 0);
  const questionsCount = performance?.questionsAnswered ?? (
    interviews.reduce((acc, i) => acc + (i.questions?.filter(q => q.answer)?.length || 0), 0)
  );

  // Chart data
  const chartLabels = completedInterviews.length > 0
    ? completedInterviews.map((item, idx) => `Session #${idx + 1}`)
    : ['Session #1', 'Session #2', 'Session #3'];

  const chartScores = completedInterviews.length > 0
    ? completedInterviews.map(item => item.score)
    : [70, 78, 85];

  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        fill: true,
        label: 'Interview Score',
        data: chartScores,
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.15)',
        tension: 0.35,
        pointBackgroundColor: '#818cf8',
        pointBorderColor: '#1e1b4b',
        pointHoverRadius: 6,
        pointRadius: 4,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleColor: '#e2e8f0',
        bodyColor: '#cbd5e1',
        borderColor: '#334155',
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: (context: any) => ` Score: ${context.parsed.y} / 100`
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(51, 65, 85, 0.3)',
        },
        ticks: {
          color: '#94a3b8',
          font: { size: 11 }
        }
      },
      y: {
        min: 40,
        max: 100,
        grid: {
          color: 'rgba(51, 65, 85, 0.3)',
        },
        ticks: {
          color: '#94a3b8',
          font: { size: 11 }
        }
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900/60 via-slate-900 to-slate-900 border border-indigo-500/25 p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 blur-[90px] rounded-full pointer-events-none" />
        
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Target Role: {user.targetRole || 'Senior Java Developer'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Welcome back, {user.name} 👋
            </h2>
            <p className="text-slate-300 text-sm max-w-xl">
              Ready for your next round? Practice with our adaptive AI interviewer to sharpen your technical depth and problem articulation.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onStartInterview}
              className="px-6 py-3 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Start New Interview</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/90 shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Interviews Completed</p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">{completedCount}</h3>
            <span className="text-[11px] text-emerald-400 mt-1 inline-flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Real mock sessions
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
            <Bot className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/90 shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average Score</p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              {avgScore} <span className="text-sm font-normal text-slate-400">/ 100</span>
            </h3>
            <span className="text-[11px] text-indigo-400 mt-1 inline-flex items-center gap-1">
              <BarChart3 className="w-3 h-3" /> Across all domains
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/90 shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Best Score</p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              {bestScore} <span className="text-sm font-normal text-slate-400">/ 100</span>
            </h3>
            <span className="text-[11px] text-amber-400 mt-1 inline-flex items-center gap-1">
              <Trophy className="w-3 h-3" /> Personal record
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <Trophy className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/90 shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Questions Answered</p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">{questionsCount}</h3>
            <span className="text-[11px] text-cyan-400 mt-1 inline-flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Evaluated by Gemini
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Main Row: Score Progression Chart & Quick Action Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart Column (2 spans) */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/60 border border-slate-800/90 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-base font-bold text-white">Performance Progression</h4>
              <p className="text-xs text-slate-400 mt-0.5">Score trends across recent technical mock interviews</p>
            </div>
            <button
              onClick={() => onNavigate('performance')}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              Full Analytics <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>

        {/* Quick Launch & Readiness Card */}
        <div className="p-6 rounded-2xl bg-gradient-to-b from-slate-900/90 to-slate-950 border border-slate-800/90 shadow-md flex flex-col justify-between">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Interview Readiness
            </div>

            <h4 className="text-lg font-bold text-white">Recommended Next Focus</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Based on your previous performance, the AI interviewer suggests targeting <strong className="text-indigo-300">Java Concurrency & Memory Model</strong> to raise your technical depth score.
            </p>

            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Technical Depth</span>
                <span className="text-indigo-400 font-semibold">80%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full w-[80%]" />
              </div>

              <div className="flex justify-between text-xs pt-1">
                <span className="text-slate-400">Communication Clarity</span>
                <span className="text-emerald-400 font-semibold">84%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full w-[84%]" />
              </div>
            </div>
          </div>

          <div className="pt-6 mt-4 border-t border-slate-800/80">
            <button
              onClick={onStartInterview}
              className="w-full py-2.5 rounded-xl font-semibold text-xs text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Practice Targeted Topics</span>
              <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
            </button>
          </div>
        </div>

      </div>

      {/* Recent Interviews Table */}
      <div className="rounded-2xl bg-slate-900/60 border border-slate-800/90 shadow-md overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h4 className="text-base font-bold text-white">Recent Interviews</h4>
            <p className="text-xs text-slate-400 mt-0.5">Transcript records and evaluations from past sessions</p>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
          >
            View All <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/60 text-xs font-semibold uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3.5">Date</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Type</th>
                <th className="px-6 py-3.5">Difficulty</th>
                <th className="px-6 py-3.5">Score</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs sm:text-sm">
              {recentInterviews.length > 0 ? (
                recentInterviews.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-400">
                      {new Date(item.startedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4 font-semibold text-white">
                      {item.role}
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {item.interviewType}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        item.difficulty === 'Advanced'
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : item.difficulty === 'Intermediate'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {item.difficulty}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold">
                      {item.status === 'COMPLETED' ? (
                        <span className={`text-xs px-2.5 py-1 rounded-full ${
                          item.score >= 80 
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' 
                            : item.score >= 60 
                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' 
                            : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                        }`}>
                          {item.score} / 100
                        </span>
                      ) : (
                        <span className="text-slate-500 font-normal">--</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        item.status === 'COMPLETED'
                          ? 'text-emerald-400 bg-emerald-500/10'
                          : 'text-amber-400 bg-amber-500/10'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${item.status === 'COMPLETED' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => onViewInterview(item.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 transition-all cursor-pointer"
                      >
                        {item.status === 'COMPLETED' ? 'View Report' : 'Resume'}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-500">
                    No interviews taken yet. Click "Start New Interview" to begin!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
