import React from 'react';
import { ViewMode } from '../types';
import { COHORT_CURRICULUM } from '../data/cohortData';
import { BookOpen, Layers, Sparkles, CheckCircle2 } from 'lucide-react';

interface CurriculumViewProps {
  onNavigate: (view: ViewMode) => void;
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({ onNavigate }) => {
  return (
    <div className="flex-1 bg-[#070b14] p-6 sm:p-8 text-white min-h-[calc(100vh-4rem)] text-left">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 font-semibold text-xs uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" />
              <span>{COHORT_CURRICULUM.cohort}</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">AI Cohort Curriculum Map</h1>
            <p className="text-gray-400 text-sm mt-1">Structured 31-day engineering roadmap covering RAG, Vector Databases, Multi-Agent Systems, MCP, and Kubernetes deployment.</p>
          </div>

          <button
            onClick={() => onNavigate('cohort_candidates')}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all shrink-0 self-start sm:self-auto"
          >
            Explore Learners Roster
          </button>
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {COHORT_CURRICULUM.modules.map((m) => (
            <div key={m.n} className="bg-[#0d1322] border border-white/10 rounded-2xl p-5 space-y-2 hover:border-cyan-500/40 transition-all">
              <div className="text-xs font-bold text-cyan-400">MODULE {m.n}</div>
              <h3 className="font-bold text-white text-base">{m.title}</h3>
              <p className="text-xs text-gray-400">Days {m.days.join(' – ')}</p>
            </div>
          ))}
        </div>

        {/* 31 Days Detailed Objectives */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <span>Daily Objectives & Tech Stack</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {COHORT_CURRICULUM.days.map((d) => (
              <div key={d.day} className="bg-[#0d1322] border border-white/10 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold">
                    Day {d.day}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-gray-400 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                    {d.type}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white">{d.title}</h3>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {d.tools.map((tool, idx) => (
                    <span key={idx} className="text-[10px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded-md font-mono">
                      {tool}
                    </span>
                  ))}
                </div>

                <ul className="space-y-1 text-xs text-gray-300 pt-2 border-t border-white/5">
                  {d.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
