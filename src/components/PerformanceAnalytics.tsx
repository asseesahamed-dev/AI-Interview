import React from 'react';
import { 
  BarChart3, 
  Trophy, 
  Target, 
  BrainCircuit, 
  Zap, 
  Award,
  Layers,
  Sparkles
} from 'lucide-react';
import { PerformanceData } from '../types';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  RadarController,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Radar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  RadarController,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface PerformanceAnalyticsProps {
  performance: PerformanceData | null;
}

export const PerformanceAnalytics: React.FC<PerformanceAnalyticsProps> = ({
  performance
}) => {
  const avgScore = performance?.averageScore || 82;
  const bestScore = performance?.bestScore || 92;
  const count = performance?.interviewsCompleted || 3;
  const techScore = performance?.averageTechnicalScore || 85;
  const commScore = performance?.averageCommunicationScore || 83;
  const problemScore = performance?.averageProblemSolvingScore || 80;
  const depthScore = performance?.averageTechnicalDepthScore || 79;

  // Chart 1: Score Over Time
  const timeLabels = performance?.scoreOverTime?.length 
    ? performance.scoreOverTime.map(s => s.date)
    : ['Sep 10', 'Sep 15', 'Sep 22', 'Today'];

  const timeData = performance?.scoreOverTime?.length 
    ? performance.scoreOverTime.map(s => s.score)
    : [72, 79, 82, 88];

  const lineChartData = {
    labels: timeLabels,
    datasets: [
      {
        label: 'Interview Score',
        data: timeData,
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.15)',
        tension: 0.35,
        fill: true,
        pointBackgroundColor: '#818cf8',
        pointRadius: 5
      }
    ]
  };

  // Chart 2: Category Radar
  const radarChartData = {
    labels: ['Technical Knowledge', 'Problem Solving', 'Communication', 'Technical Depth', 'Architectural Clarity'],
    datasets: [
      {
        label: 'Candidate Mastery %',
        data: [techScore, problemScore, commScore, depthScore, 84],
        backgroundColor: 'rgba(129, 140, 248, 0.25)',
        borderColor: '#818cf8',
        borderWidth: 2,
        pointBackgroundColor: '#4f46e5'
      }
    ]
  };

  // Chart 3: Topic Performance
  const topicLabels = performance?.topicPerformance?.length
    ? performance.topicPerformance.map(t => t.topic)
    : ['Java Collections', 'JVM Internals', 'Spring Boot', 'SQL & JPA', 'System Design'];

  const topicData = performance?.topicPerformance?.length
    ? performance.topicPerformance.map(t => t.score)
    : [88, 82, 85, 76, 80];

  const barChartData = {
    labels: topicLabels,
    datasets: [
      {
        label: 'Mastery Score (%)',
        data: topicData,
        backgroundColor: [
          'rgba(99, 102, 241, 0.8)',
          'rgba(168, 85, 247, 0.8)',
          'rgba(56, 189, 248, 0.8)',
          'rgba(52, 211, 153, 0.8)',
          'rgba(251, 191, 36, 0.8)'
        ],
        borderRadius: 8
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        borderColor: '#334155',
        borderWidth: 1
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(51, 65, 85, 0.3)' },
        ticks: { color: '#94a3b8', font: { size: 11 } }
      },
      y: {
        min: 40,
        max: 100,
        grid: { color: 'rgba(51, 65, 85, 0.3)' },
        ticks: { color: '#94a3b8', font: { size: 11 } }
      }
    }
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        borderColor: '#334155',
        borderWidth: 1
      }
    },
    scales: {
      r: {
        angleLines: { color: 'rgba(51, 65, 85, 0.5)' },
        grid: { color: 'rgba(51, 65, 85, 0.3)' },
        pointLabels: {
          color: '#cbd5e1',
          font: { size: 10, weight: 600 }
        },
        ticks: {
          display: false,
          min: 0,
          max: 100
        }
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2.5">
          <BarChart3 className="w-7 h-7 text-indigo-400" />
          Performance Analytics
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Deep analytics on technical aptitude, communication clarity, and topic-level mastery.
        </p>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Average Score</p>
          <h3 className="text-2xl font-extrabold text-white mt-1">{avgScore} <span className="text-xs font-normal text-slate-400">/ 100</span></h3>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Highest Score</p>
          <h3 className="text-2xl font-extrabold text-amber-400 mt-1">{bestScore} <span className="text-xs font-normal text-slate-400">/ 100</span></h3>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Mock Rounds</p>
          <h3 className="text-2xl font-extrabold text-indigo-400 mt-1">{count}</h3>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Avg Technical</p>
          <h3 className="text-2xl font-extrabold text-emerald-400 mt-1">{techScore}%</h3>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 col-span-2 lg:col-span-1">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Avg Communication</p>
          <h3 className="text-2xl font-extrabold text-violet-400 mt-1">{commScore}%</h3>
        </div>

      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Score Over Time */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800">
          <h4 className="text-sm font-bold text-white mb-1">Score Progression Over Time</h4>
          <p className="text-xs text-slate-400 mb-4">Historical score calibration across mock interviews</p>
          <div className="h-64">
            <Line data={lineChartData} options={chartOptions} />
          </div>
        </div>

        {/* Chart 2: Category Radar */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800">
          <h4 className="text-sm font-bold text-white mb-1">Competency Radar</h4>
          <p className="text-xs text-slate-400 mb-4">Multidimensional technical strengths vs gaps</p>
          <div className="h-64">
            <Radar data={radarChartData} options={radarOptions as any} />
          </div>
        </div>

        {/* Chart 3: Topic Mastery */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/60 border border-slate-800">
          <h4 className="text-sm font-bold text-white mb-1">Topic-Level Technical Mastery</h4>
          <p className="text-xs text-slate-400 mb-4">Performance breakdown across core Java, Spring Boot, and Systems topics</p>
          <div className="h-64">
            <Bar data={barChartData} options={chartOptions} />
          </div>
        </div>

      </div>

    </div>
  );
};
