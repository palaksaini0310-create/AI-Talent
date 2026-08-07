import React, { useState } from 'react';
import { ViewMode } from '../types';
import { CANDIDATE_PROFILES, CandidateProfile } from '../data/cohortData';
import { Sparkles, LayoutDashboard, PlayCircle, BarChart3, User, Menu, X, ChevronDown, CheckCircle2 } from 'lucide-react';

interface NavbarProps {
  currentView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  onOpenModal: (modal: 'solutions' | 'pricing' | 'about' | 'login') => void;
  selectedCandidate?: CandidateProfile;
  onSelectCandidate?: (candidate: CandidateProfile) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  onOpenModal,
  selectedCandidate,
  onSelectCandidate
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const activeCand = selectedCandidate || CANDIDATE_PROFILES[0];

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-[#090d16]/80 border-b border-white/10 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onNavigate('landing')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 p-[1px] shadow-[0_0_15px_rgba(0,242,254,0.4)] flex items-center justify-center">
            <div className="w-full h-full bg-[#090d16] rounded-[11px] flex items-center justify-center">
              <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 text-lg">A</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-white font-bold text-lg tracking-tight">AI Talent</span>
            <span className="text-gray-500 text-sm hidden sm:inline">|</span>
            <span className="text-gray-300 text-sm font-medium hidden sm:inline">AI Interview Agent</span>
          </div>
        </div>

        {/* View Quick Selector Tabs (Central) */}
        <div className="hidden xl:flex items-center space-x-1 bg-white/5 border border-white/10 rounded-full p-1 shadow-inner">
          <button
            onClick={() => onNavigate('landing')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center space-x-1.5 ${
              currentView === 'landing' || currentView === 'setup_modal'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_0_12px_rgba(99,102,241,0.5)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Landing</span>
          </button>

          <button
            onClick={() => onNavigate('dashboard')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center space-x-1.5 ${
              currentView === 'dashboard'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_0_12px_rgba(99,102,241,0.5)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => onNavigate('candidate_select')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center space-x-1.5 ${
              currentView === 'candidate_select'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_0_12px_rgba(99,102,241,0.5)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5 text-cyan-400" />
            <span>Select Candidate</span>
          </button>

          <button
            onClick={() => onNavigate('cohort_candidates')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center space-x-1.5 ${
              currentView === 'cohort_candidates'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_0_12px_rgba(99,102,241,0.5)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>AI Cohort Learners</span>
          </button>

          <button
            onClick={() => onNavigate('topic_setup')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center space-x-1.5 ${
              currentView === 'topic_setup'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_0_12px_rgba(99,102,241,0.5)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <PlayCircle className="w-3.5 h-3.5" />
            <span>Setup Practice</span>
          </button>

          <button
            onClick={() => onNavigate('interview')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center space-x-1.5 ${
              currentView === 'interview'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_0_12px_rgba(99,102,241,0.5)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>Live Session</span>
          </button>

          <button
            onClick={() => onNavigate('report')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center space-x-1.5 ${
              currentView === 'report'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_0_12px_rgba(99,102,241,0.5)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Feedback Report</span>
          </button>
        </div>

        {/* Candidate Quick Selector & CTA */}
        <div className="hidden md:flex items-center space-x-3 text-sm font-medium relative">
          
          {/* Candidate Dropdown Selector */}
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center space-x-2 bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-full transition-all text-xs cursor-pointer"
            >
              <div className="w-5 h-5 rounded-full bg-cyan-400 text-black font-extrabold flex items-center justify-center text-[10px]">
                {activeCand.member.name.charAt(0)}
              </div>
              <span className="text-gray-200 font-semibold">{activeCand.member.name}</span>
              <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
            </button>

            {showDropdown && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-[#0c101c] border border-cyan-500/30 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.8)] z-50 p-2 space-y-1">
                <div className="px-3 py-1.5 text-[10px] font-bold text-cyan-400 uppercase tracking-wider border-b border-white/10">
                  Select Candidate for Interview
                </div>
                <div className="max-h-60 overflow-y-auto space-y-1 pt-1">
                  {CANDIDATE_PROFILES.map((c) => {
                    const isSel = activeCand.member.id === c.member.id;
                    return (
                      <button
                        key={c.member.id}
                        onClick={() => {
                          if (onSelectCandidate) onSelectCandidate(c);
                          setShowDropdown(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                          isSel ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'text-gray-300 hover:bg-white/5'
                        }`}
                      >
                        <div>
                          <div>{c.member.name}</div>
                          <div className="text-[10px] text-gray-400">{c.member.jobRole}</div>
                        </div>
                        {isSel && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => onNavigate('interview')}
            className="px-4 py-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 font-bold hover:from-cyan-300 hover:to-teal-300 shadow-[0_0_15px_rgba(0,242,254,0.3)] transition-all text-xs flex items-center space-x-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Start Interview</span>
          </button>
        </div>

        {/* Mobile Hamburger Menu Button */}
        <div className="flex md:hidden items-center space-x-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-gray-400 hover:text-white focus:outline-none"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0c101c] border-b border-white/10 px-4 pt-3 pb-6 space-y-3">
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-white/10">
            <button
              onClick={() => { onNavigate('landing'); setMobileMenuOpen(false); }}
              className="px-3 py-2 rounded-lg bg-white/5 text-gray-200 text-xs font-semibold text-left"
            >
              Landing Page
            </button>
            <button
              onClick={() => { onNavigate('dashboard'); setMobileMenuOpen(false); }}
              className="px-3 py-2 rounded-lg bg-white/5 text-gray-200 text-xs font-semibold text-left"
            >
              Candidate Dashboard
            </button>
            <button
              onClick={() => { onNavigate('topic_setup'); setMobileMenuOpen(false); }}
              className="px-3 py-2 rounded-lg bg-white/5 text-gray-200 text-xs font-semibold text-left"
            >
              Interview Setup
            </button>
            <button
              onClick={() => { onNavigate('interview'); setMobileMenuOpen(false); }}
              className="px-3 py-2 rounded-lg bg-white/5 text-gray-200 text-xs font-semibold text-left"
            >
              Live Interview
            </button>
          </div>

          <div className="pt-2">
            <div className="text-[10px] font-bold text-cyan-400 uppercase mb-2">Select Active Candidate</div>
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
              {CANDIDATE_PROFILES.map((c) => (
                <button
                  key={c.member.id}
                  onClick={() => {
                    if (onSelectCandidate) onSelectCandidate(c);
                    setMobileMenuOpen(false);
                  }}
                  className={`p-2 rounded-lg text-xs text-left border ${
                    activeCand.member.id === c.member.id ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'bg-white/5 border-white/10 text-gray-300'
                  }`}
                >
                  <div className="font-bold truncate">{c.member.name}</div>
                  <div className="text-[10px] text-gray-400 truncate">{c.member.jobRole}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col space-y-2 pt-2 text-sm border-t border-white/10">
            <button onClick={() => { onOpenModal('solutions'); setMobileMenuOpen(false); }} className="text-left text-gray-300 hover:text-cyan-400 py-1">Solutions</button>
            <button onClick={() => { onOpenModal('pricing'); setMobileMenuOpen(false); }} className="text-left text-gray-300 hover:text-cyan-400 py-1">Pricing</button>
            <button onClick={() => { onOpenModal('about'); setMobileMenuOpen(false); }} className="text-left text-gray-300 hover:text-cyan-400 py-1">About</button>
            <button onClick={() => { onOpenModal('login'); setMobileMenuOpen(false); }} className="text-left text-cyan-400 font-semibold py-1">Login / Register</button>
          </div>
        </div>
      )}
    </header>
  );
};
