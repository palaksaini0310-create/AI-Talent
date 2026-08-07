import React from 'react';
import { ViewMode, InterviewSession } from '../types';
import { PlayCircle, FileText, ChevronRight, BarChart2 } from 'lucide-react';

interface PracticeHistoryViewProps {
  sessions: InterviewSession[];
  onNavigate: (view: ViewMode) => void;
  onSelectSession: (session: InterviewSession) => void;
}

export const PracticeHistoryView: React.FC<PracticeHistoryViewProps> = ({
  sessions,
  onNavigate,
  onSelectSession
}) => {
  return (
    <div className="flex-1 bg-[#070b14] p-6 sm:p-8 text-white min-h-[calc(100vh-4rem)] text-left">
      <div className="max-w-5xl mx-auto space-y-8">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">Practice History</h1>
            <p className="text-gray-400 text-sm mt-1">Review past AI interview recordings, evaluations, and score trends.</p>
          </div>

          <button
            onClick={() => onNavigate('topic_setup')}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all flex items-center space-x-2 self-start sm:self-auto"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Start New Practice</span>
          </button>
        </div>

        {/* Sessions List Table */}
        <div className="bg-[#0d1322] border border-white/10 rounded-2xl overflow-hidden shadow-lg">
          <div className="p-4 bg-white/5 border-b border-white/10 grid grid-cols-12 text-xs font-semibold text-gray-400">
            <div className="col-span-5">Target Role & Session</div>
            <div className="col-span-3">Topic / Difficulty</div>
            <div className="col-span-2">Overall Score</div>
            <div className="col-span-2 text-right">Action</div>
          </div>

          <div className="divide-y divide-white/5">
            {sessions.map((item, idx) => {
              const score = item.report?.overallScore || 88;
              return (
                <div 
                  key={item.id} 
                  className="p-4 grid grid-cols-12 items-center hover:bg-white/5 transition-colors cursor-pointer"
                  onClick={() => { onSelectSession(item); onNavigate('report'); }}
                >
                  <div className="col-span-5 flex items-center space-x-3">
                    <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{item.role}</div>
                      <div className="text-xs text-gray-400">Session {idx + 1} • {item.date}</div>
                    </div>
                  </div>

                  <div className="col-span-3 text-xs text-gray-300">
                    <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-gray-300 font-medium">
                      {item.topic} ({item.difficulty})
                    </span>
                  </div>

                  <div className="col-span-2">
                    <span className="font-extrabold text-cyan-300 text-base">{score}</span>
                    <span className="text-xs text-gray-400">/100</span>
                  </div>

                  <div className="col-span-2 text-right">
                    <button className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-400 text-xs font-semibold inline-flex items-center space-x-1">
                      <span>View Report</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
