import React, { useState } from 'react';
import { ViewMode } from '../types';
import { CANDIDATE_PROFILES, CandidateProfile } from '../data/cohortData';
import { UserCheck, Sparkles, Search, CheckCircle2, PlayCircle, ArrowRight, Award, Briefcase, GraduationCap } from 'lucide-react';

interface CandidateSelectionScreenProps {
  onNavigate: (view: ViewMode) => void;
  selectedCandidate: CandidateProfile;
  onSelectCandidate: (candidate: CandidateProfile) => void;
}

export const CandidateSelectionScreen: React.FC<CandidateSelectionScreenProps> = ({
  onNavigate,
  selectedCandidate,
  onSelectCandidate
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCandidate, setActiveCandidate] = useState<CandidateProfile>(selectedCandidate || CANDIDATE_PROFILES[0]);

  const filteredCandidates = CANDIDATE_PROFILES.filter(c =>
    c.member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.member.jobRole.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.member.education.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectAndProceed = (candidate: CandidateProfile, directToInterview: boolean = false) => {
    onSelectCandidate(candidate);
    if (directToInterview) {
      onNavigate('interview');
    } else {
      onNavigate('topic_setup');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#070b14] p-6 sm:p-10 text-white flex flex-col justify-between relative overflow-hidden text-left">
      
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-6xl mx-auto w-full space-y-8 relative z-10 my-auto">
        
        {/* Title Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Step 1: Choose Active Candidate</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">Select Candidate for Interview</h1>
          <p className="text-gray-300 text-sm sm:text-base max-w-xl mx-auto">
            Select who will be giving the AI technical interview. Questions, progress context, and final reports will adapt dynamically to this candidate's profile.
          </p>
        </div>

        {/* Search bar */}
        <div className="max-w-md mx-auto relative">
          <input
            type="text"
            placeholder="Search candidate by name, role, or background..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0d1322] border border-white/15 focus:border-cyan-400 rounded-2xl pl-11 pr-4 py-3 text-xs sm:text-sm text-white placeholder-gray-500 outline-none transition-all shadow-lg"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
        </div>

        {/* Main Grid: Candidates List & Selected Spotlight */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Candidate Cards Grid (7 Cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[520px] overflow-y-auto pr-1">
            {filteredCandidates.map((c) => {
              const isSelected = activeCandidate.member.id === c.member.id;
              return (
                <div
                  key={c.member.id}
                  onClick={() => {
                    setActiveCandidate(c);
                    onSelectCandidate(c);
                  }}
                  className={`p-4 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between relative space-y-3 ${
                    isSelected
                      ? 'bg-gradient-to-br from-blue-900/60 via-indigo-900/60 to-purple-900/40 border-cyan-400 shadow-[0_0_25px_rgba(0,242,254,0.25)] ring-1 ring-cyan-400'
                      : 'bg-[#0d1322]/80 border-white/10 hover:bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-full font-bold flex items-center justify-center text-sm shrink-0 shadow-md ${
                        isSelected ? 'bg-cyan-400 text-black font-extrabold' : 'bg-indigo-500/20 text-cyan-300'
                      }`}>
                        {c.member.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-white">{c.member.name}</h3>
                        <p className="text-xs text-cyan-300 font-medium">{c.member.jobRole}</p>
                      </div>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" />
                    )}
                  </div>

                  <div className="text-[11px] text-gray-400 space-y-1 border-t border-white/5 pt-2">
                    <div className="flex items-center space-x-1.5">
                      <Briefcase className="w-3 h-3 text-indigo-400 shrink-0" />
                      <span>{c.member.yearsExperience} yrs experience</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <GraduationCap className="w-3 h-3 text-indigo-400 shrink-0" />
                      <span className="truncate">{c.member.education}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] bg-black/30 px-2.5 py-1 rounded-lg">
                    <span className="text-gray-400">Missions Completed</span>
                    <span className="font-bold text-emerald-400">{c.signals.missionsCompleted}/31</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Candidate Spotlight Panel (5 Cols) */}
          <div className="lg:col-span-5 bg-[#0d1322] border border-cyan-500/30 rounded-3xl p-6 sm:p-7 space-y-6 shadow-[0_0_40px_rgba(0,242,254,0.15)] relative overflow-hidden">
            
            <div className="flex items-center space-x-4 border-b border-white/10 pb-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 text-white font-black text-2xl flex items-center justify-center shadow-lg shrink-0">
                {activeCandidate.member.name.charAt(0)}
              </div>
              <div>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2.5 py-0.5 rounded-full border border-cyan-500/20 uppercase">
                  Active Candidate
                </span>
                <h2 className="text-2xl font-bold text-white mt-1">{activeCandidate.member.name}</h2>
                <p className="text-xs text-gray-300">{activeCandidate.member.jobRole} • {activeCandidate.member.education}</p>
              </div>
            </div>

            {/* Signal Stats */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <div className="text-base sm:text-lg font-bold text-cyan-300">{activeCandidate.signals.missionsCompleted}</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider">Missions</div>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <div className="text-base sm:text-lg font-bold text-emerald-300">{activeCandidate.signals.missionsFirstTry}</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider">First Try</div>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <div className="text-base sm:text-lg font-bold text-indigo-300">{activeCandidate.signals.commitDays}</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider">Commit Days</div>
              </div>
            </div>

            {/* Mission Highlight List */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-gray-300 uppercase tracking-wider">Curriculum Highlights</div>
              <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                {activeCandidate.missions.slice(0, 5).map((m) => (
                  <div key={m.day} className="text-xs p-2 rounded-lg bg-black/40 border border-white/5 flex items-center justify-between">
                    <span className="text-cyan-400 font-mono font-semibold">Day {m.day}</span>
                    <span className="text-gray-200 truncate mx-2 flex-1">{m.title}</span>
                    <span className="text-[10px] text-emerald-400 font-bold">{m.passed ? 'Passed' : 'Pending'}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <button
                onClick={() => handleSelectAndProceed(activeCandidate, true)}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-[0_0_25px_rgba(99,102,241,0.5)] transition-all flex items-center justify-center space-x-2"
              >
                <PlayCircle className="w-4 h-4" />
                <span>Start Live Interview for {activeCandidate.member.name.split(' ')[0]}</span>
              </button>

              <button
                onClick={() => handleSelectAndProceed(activeCandidate, false)}
                className="w-full py-3 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white font-semibold text-xs transition-all flex items-center justify-center space-x-1.5"
              >
                <span>Customize Topic & Difficulty</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
