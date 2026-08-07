import React from 'react';
import { ViewMode } from '../types';
import { LayoutDashboard, UserCheck, Users, BookMarked, PlayCircle, MessageSquare, BookOpen, Settings } from 'lucide-react';

interface SidebarProps {
  currentView: ViewMode;
  onNavigate: (view: ViewMode) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate }) => {
  const navItems = [
    { id: 'dashboard' as ViewMode, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'candidate_select' as ViewMode, label: 'Select Candidate', icon: UserCheck },
    { id: 'cohort_candidates' as ViewMode, label: 'Cohort Roster', icon: Users },
    { id: 'curriculum' as ViewMode, label: 'Curriculum Map', icon: BookMarked },
    { id: 'practice_history' as ViewMode, label: 'Practice History', icon: PlayCircle },
    { id: 'report' as ViewMode, label: 'Feedback Report', icon: MessageSquare },
  ];

  return (
    <aside className="w-64 bg-[#090d16] border-r border-white/10 flex flex-col justify-between p-4 min-h-[calc(100vh-4rem)]">
      <div>
        {/* Brand Header */}
        <div 
          onClick={() => onNavigate('landing')}
          className="flex items-center space-x-3 pb-6 border-b border-white/10 cursor-pointer mb-6 px-2 hover:opacity-90 transition-opacity"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 p-[1px] shadow-[0_0_12px_rgba(0,242,254,0.4)] flex items-center justify-center">
            <div className="w-full h-full bg-[#090d16] rounded-[10px] flex items-center justify-center">
              <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 text-base">A</span>
            </div>
          </div>
          <div>
            <div className="text-white font-bold text-sm leading-none">AI Talent</div>
            <div className="text-gray-400 text-xs font-normal mt-0.5">AI Interview Agent</div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center space-x-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_0_18px_rgba(99,102,241,0.4)] border border-indigo-400/30'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="space-y-1 pt-4 border-t border-white/10">
        <button
          onClick={() => onNavigate('resources')}
          className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
            currentView === 'resources' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <BookOpen className="w-5 h-5 text-gray-400" />
          <span>Resources</span>
        </button>

        <button
          onClick={() => onNavigate('settings')}
          className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
            currentView === 'settings' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Settings className="w-5 h-5 text-gray-400" />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
};
