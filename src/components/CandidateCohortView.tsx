import React, { useState } from 'react';
import { ViewMode } from '../types';
import { CANDIDATE_PROFILES, CandidateProfile } from '../data/cohortData';
import { User, CheckCircle2, AlertCircle, XCircle, PlayCircle, Award, Sparkles, Search, ChevronRight } from 'lucide-react';

interface CandidateCohortViewProps {
  onNavigate: (view: ViewMode) => void;
  onSelectCandidateToInterview: (candidate: CandidateProfile) => void;
}

export const CandidateCohortView: React.FC<CandidateCohortViewProps> = ({
  onNavigate,
  onSelectCandidateToInterview
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateProfile>(CANDIDATE_PROFILES[0]);

  const filteredCandidates = CANDIDATE_PROFILES.filter(c =>
    c.member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.member.jobRole.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 bg-[#070b14] p-6 sm:p-8 text-white min-h-[calc(100vh-4rem)] text-left">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 font-semibold text-xs uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" />
              <span>31-Day AI Cohort Participants</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">Candidate Roster & Learning Profiles</h1>
            <p className="text-gray-400 text-sm mt-1">Select any cohort learner to inspect their mission attempts and start a personalized AI technical interview.</p>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              placeholder="Search candidate name or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0d1322] border border-white/10 focus:border-cyan-400 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 outline-none transition-all"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Layout: Left Candidates List, Right Selected Candidate Deep Dive */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Candidates List (5 Cols) */}
          <div className="lg:col-span-5 bg-[#0d1322] border border-white/10 rounded-2xl overflow-hidden divide-y divide-white/5 max-h-[700px] overflow-y-auto">
            {filteredCandidates.map((c) => {
              const isSelected = selectedCandidate.member.id === c.member.id;
              return (
                <div
                  key={c.member.id}
                  onClick={() => setSelectedCandidate(c)}
                  className={`p-4 flex items-center justify-between cursor-pointer transition-all ${
                    isSelected 
                      ? 'bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border-l-4 border-cyan-400' 
                      : 'hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-cyan-300 font-bold text-sm shrink-0">
                      {c.member.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-white text-sm flex items-center space-x-2">
                        <span>{c.member.name}</span>
                        <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full font-mono text-cyan-300">{c.member.id}</span>
                      </div>
                      <div className="text-xs text-gray-400">{c.member.jobRole} • {c.member.yearsExperience} yrs exp</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-400 block">{c.signals.missionsCompleted}/31</span>
                    <span className="text-[10px] text-gray-400">{c.signals.commitDays} Days</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Candidate Profile Inspector (7 Cols) */}
          <div className="lg:col-span-7 bg-[#0d1322] border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6">
            
            {/* Top Bar of Selected Candidate */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-2xl shadow-[0_0_20px_rgba(99,102,241,0.4)]">
                  {selectedCandidate.member.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">{selectedCandidate.member.name}</h2>
                  <p className="text-xs text-cyan-300 font-medium mt-0.5">{selectedCandidate.member.jobRole} • {selectedCandidate.member.education}</p>
                </div>
              </div>

              <button
                onClick={() => {
                  onSelectCandidateToInterview(selectedCandidate);
                }}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-[0_0_25px_rgba(99,102,241,0.5)] transition-all flex items-center justify-center space-x-2 shrink-0"
              >
                <PlayCircle className="w-4 h-4" />
                <span>Interview {selectedCandidate.member.name.split(' ')[0]}</span>
              </button>
            </div>

            {/* Signals Grid */}
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <div className="text-lg font-bold text-cyan-300">{selectedCandidate.signals.missionsCompleted}</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Missions Passed</div>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <div className="text-lg font-bold text-emerald-300">{selectedCandidate.signals.missionsFirstTry}</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">First-Try Pass</div>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <div className="text-lg font-bold text-indigo-300">{selectedCandidate.signals.commitDays}</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Commit Days</div>
              </div>
            </div>

            {/* Missions Attempt Log */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-300">Cohort Missions & Performance Signals</h3>

              <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                {selectedCandidate.missions.map((m) => (
                  <div key={m.day} className="p-3 rounded-xl bg-[#080d19] border border-white/5 flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-3">
                      <span className="w-12 text-center font-mono text-[11px] font-semibold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20">
                        Day {m.day}
                      </span>
                      <span className="font-semibold text-white">{m.title}</span>
                    </div>

                    <div>
                      {m.skipped ? (
                        <span className="inline-flex items-center space-x-1 text-gray-400 bg-gray-800 px-2.5 py-0.5 rounded-full text-[10px]">
                          <XCircle className="w-3 h-3" />
                          <span>Skipped</span>
                        </span>
                      ) : m.passed ? (
                        <span className="inline-flex items-center space-x-1 text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Passed ({m.attempts} {m.attempts === 1 ? 'attempt' : 'attempts'})</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-semibold">
                          <AlertCircle className="w-3 h-3" />
                          <span>Failed ({m.attempts} attempts)</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
