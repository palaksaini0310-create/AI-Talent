import React, { useState } from 'react';
import { ViewMode, Difficulty, Topic } from '../types';
import { CANDIDATE_PROFILES, CandidateProfile } from '../data/cohortData';
import { PlayCircle, HelpCircle, UserCheck, Sparkles } from 'lucide-react';

interface TopicDifficultySetupProps {
  onNavigate: (view: ViewMode) => void;
  onConfirmSetup: (difficulty: Difficulty, topic: Topic) => void;
  initialDifficulty?: Difficulty;
  initialTopic?: Topic;
  selectedCandidate?: CandidateProfile;
  onSelectCandidate?: (candidate: CandidateProfile) => void;
}

export const TopicDifficultySetup: React.FC<TopicDifficultySetupProps> = ({
  onNavigate,
  onConfirmSetup,
  initialDifficulty = 'Medium',
  initialTopic = 'General',
  selectedCandidate,
  onSelectCandidate
}) => {
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(initialDifficulty);
  const [selectedTopic, setSelectedTopic] = useState<Topic>(initialTopic);
  const [activeCandidate, setActiveCandidate] = useState<CandidateProfile>(selectedCandidate || CANDIDATE_PROFILES[0]);

  const difficulties: Difficulty[] = ['Easy', 'Medium', 'Hard'];
  const topics: Topic[] = ['General', 'Technical', 'Behavioral', 'Case Study', 'System Design'];

  const handleCandidateChange = (cand: CandidateProfile) => {
    setActiveCandidate(cand);
    if (onSelectCandidate) {
      onSelectCandidate(cand);
    }
  };

  const handleStart = () => {
    if (onSelectCandidate) {
      onSelectCandidate(activeCandidate);
    }
    onConfirmSetup(selectedDifficulty, selectedTopic);
    onNavigate('interview');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#070b14] flex flex-col items-center justify-center p-6 text-center text-white relative overflow-hidden">
      
      {/* Glow backgrounds */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-4xl w-full space-y-10 relative z-10 py-6">
        
        {/* Title */}
        <div className="space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Simulation Configurator</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">Interview Setup</h1>
          <p className="text-gray-400 text-sm sm:text-base max-w-xl mx-auto">
            Choose the candidate giving the interview, difficulty level, and focus topic for your AI simulation session.
          </p>
        </div>

        {/* Candidate Selection Section */}
        <div className="space-y-4 text-left bg-[#0d1322] border border-white/10 rounded-2xl p-5 sm:p-6 shadow-lg">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <UserCheck className="w-5 h-5 text-cyan-400" />
              <h2 className="text-base font-bold text-white">1. Select Candidate giving the Interview</h2>
            </div>
            <span className="text-xs text-cyan-400 font-mono">
              Selected: <strong className="text-white font-semibold">{activeCandidate.member.name}</strong> ({activeCandidate.member.jobRole})
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[260px] overflow-y-auto pr-1">
            {CANDIDATE_PROFILES.map((c) => {
              const isSelected = activeCandidate.member.id === c.member.id;
              return (
                <button
                  key={c.member.id}
                  type="button"
                  onClick={() => handleCandidateChange(c)}
                  className={`p-3 rounded-xl border text-left transition-all flex items-center space-x-3 ${
                    isSelected
                      ? 'bg-gradient-to-r from-blue-900/60 to-indigo-900/60 border-cyan-400 text-white shadow-[0_0_15px_rgba(0,242,254,0.25)] ring-1 ring-cyan-400'
                      : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-full font-bold flex items-center justify-center text-xs shrink-0 ${
                    isSelected ? 'bg-cyan-400 text-black font-extrabold' : 'bg-indigo-500/20 text-cyan-300'
                  }`}>
                    {c.member.name.charAt(0)}
                  </div>
                  <div className="truncate min-w-0 flex-1">
                    <div className="font-bold text-xs truncate text-white">{c.member.name}</div>
                    <div className="text-[10px] text-gray-400 truncate">{c.member.jobRole} • {c.member.yearsExperience} yrs</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty Selection */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-gray-200 text-left">2. Select Difficulty</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {difficulties.map((diff) => {
              const isSelected = selectedDifficulty === diff;
              return (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`px-8 py-3 rounded-full text-sm font-semibold transition-all duration-200 border ${
                    isSelected
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 border-indigo-400 text-white shadow-[0_0_25px_rgba(99,102,241,0.6)] scale-105'
                      : 'bg-white/5 border-white/10 text-gray-300 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {diff}
                </button>
              );
            })}
          </div>
        </div>

        {/* Topic Selection */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-gray-200 text-left">3. Select Topic</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {topics.map((top) => {
              const isSelected = selectedTopic === top;
              return (
                <button
                  key={top}
                  onClick={() => setSelectedTopic(top)}
                  className={`px-6 py-3 rounded-full text-sm font-semibold transition-all duration-200 border ${
                    isSelected
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 border-indigo-400 text-white shadow-[0_0_25px_rgba(99,102,241,0.6)] scale-105'
                      : 'bg-white/5 border-white/10 text-gray-300 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {top}
                </button>
              );
            })}
          </div>
        </div>

        {/* Big Glow CTA Button */}
        <div className="pt-2">
          <button
            onClick={handleStart}
            className="w-full sm:w-80 py-4 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-lg shadow-[0_0_35px_rgba(99,102,241,0.6)] transition-all transform hover:scale-105 active:scale-100 flex items-center justify-center space-x-2 mx-auto"
          >
            <PlayCircle className="w-5 h-5" />
            <span>Start {activeCandidate.member.name}'s Interview</span>
          </button>
        </div>

        {/* Footer help guide link */}
        <div className="pt-2 text-xs text-gray-400 flex items-center justify-center space-x-1.5">
          <span>Need help getting started?</span>
          <button 
            onClick={() => onNavigate('resources')}
            className="text-cyan-400 hover:underline font-medium inline-flex items-center space-x-1"
          >
            <span>View Guide</span>
            <HelpCircle className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
