import React, { useState } from 'react';
import { 
  History, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  Calendar,
  Layers,
  ChevronRight
} from 'lucide-react';
import { Interview } from '../types';

interface InterviewHistoryProps {
  interviews: Interview[];
  onViewInterview: (id: number) => void;
  onStartNew: () => void;
}

export const InterviewHistory: React.FC<InterviewHistoryProps> = ({
  interviews,
  onViewInterview,
  onStartNew
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  const roles = ['ALL', ...Array.from(new Set(interviews.map(i => i.role)))];

  const filtered = interviews.filter(item => {
    const matchesSearch = item.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.interviewType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || item.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2.5">
            <History className="w-7 h-7 text-indigo-400" />
            Interview History
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Review your past mock interview transcripts, rubric evaluations, and difficulty adaptations.
          </p>
        </div>

        <button
          onClick={onStartNew}
          className="px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Start New Interview</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by job role or interview type..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            {roles.map(r => (
              <option key={r} value={r}>{r === 'ALL' ? 'All Roles' : r}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-slate-900/60 border border-slate-800 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/70 text-xs font-semibold uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3.5">Session ID</th>
                <th className="px-6 py-3.5">Date</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Type</th>
                <th className="px-6 py-3.5">Difficulty</th>
                <th className="px-6 py-3.5">Questions</th>
                <th className="px-6 py-3.5">Score</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs sm:text-sm">
              {filtered.length > 0 ? (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-500">
                      #{item.id}
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-400">
                      {new Date(item.startedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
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
                    <td className="px-6 py-4 text-slate-400">
                      {item.questions.filter(q => q.answer).length} / {item.totalQuestions}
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
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 transition-all cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>{item.status === 'COMPLETED' ? 'View Report' : 'Resume'}</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-slate-500">
                    No matching interviews found.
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
