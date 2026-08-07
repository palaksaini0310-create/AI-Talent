import React from 'react';
import { ViewMode, UserProfile, InterviewSession } from '../types';
import { Bell, ChevronRight, ArrowRight, FileText, MessageSquare, CheckCircle2 } from 'lucide-react';

interface CandidateDashboardProps {
  userProfile: UserProfile;
  sessions: InterviewSession[];
  onNavigate: (view: ViewMode) => void;
  onSelectSession: (session: InterviewSession) => void;
}

export const CandidateDashboard: React.FC<CandidateDashboardProps> = ({
  userProfile,
  sessions,
  onNavigate,
  onSelectSession
}) => {
  return (
    <div className="flex-1 bg-[#070b14] p-6 sm:p-8 text-white min-h-[calc(100vh-4rem)]">
      
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Candidate Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Track your AI interview performance, practice history, and next steps.</p>
        </div>

        {/* User Info & Notifications Header */}
        <div className="flex items-center space-x-5 self-start sm:self-auto">
          {/* Bell Icon with Red Badge */}
          <div className="relative p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-500/30 text-gray-300 hover:text-white cursor-pointer transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-[#070b14]" />
          </div>

          {/* User Profile Pill */}
          <div className="flex items-center space-x-3 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
            <img 
              src={userProfile.avatarUrl} 
              alt={userProfile.name} 
              className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-500/50"
            />
            <div className="text-left hidden sm:block">
              <div className="text-sm font-bold text-white leading-tight">{userProfile.name}</div>
              <div className="text-xs text-gray-400">{userProfile.email}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="space-y-6">
        
        {/* Top 2 Cards Row (Readiness + Surfaces) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Card 1: Interview Readiness (78%) */}
          <div className="lg:col-span-7 bg-[#0d1322] border border-indigo-500/30 rounded-2xl p-6 sm:p-8 relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-6 shadow-[0_0_30px_rgba(99,102,241,0.15)]">
            
            {/* Left Content */}
            <div className="space-y-4 max-w-md text-left">
              <span className="inline-block px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 text-xs font-semibold">
                Interview Agent
              </span>

              <h2 className="text-2xl font-bold text-white tracking-tight">Interview Readiness</h2>
              
              <p className="text-gray-300 text-sm leading-relaxed">
                Reinvent your next personalized interview simulations with instant AI feedback and score tracking.
              </p>

              <button
                onClick={() => onNavigate('topic_setup')}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all flex items-center space-x-2"
              >
                <span>Start Interview</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Right Side: 78% Score Ring Gauge matching Image 3 */}
            <div className="relative flex items-center justify-center shrink-0">
              <svg className="w-36 h-36 transform -rotate-90">
                {/* Background Ring */}
                <circle
                  cx="72"
                  cy="72"
                  r="56"
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeWidth="12"
                  fill="transparent"
                />
                {/* Animated Glowing Progress Arc (78%) */}
                <circle
                  cx="72"
                  cy="72"
                  r="56"
                  stroke="url(#blue-cyan-gradient)"
                  strokeWidth="12"
                  strokeDasharray="351.86"
                  strokeDashoffset={351.86 * (1 - 0.78)}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-1000 ease-out"
                />
                <defs>
                  <linearGradient id="blue-cyan-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#00f2fe" />
                    <stop offset="100%" stopColor="#4f46e5" />
                  </linearGradient>
                </defs>
              </svg>
              
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-3xl font-extrabold text-white tracking-tight">78%</span>
              </div>
            </div>
          </div>

          {/* Card 2: Surfaces / Recommendations */}
          <div className="lg:col-span-5 bg-[#0d1322] border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between text-left">
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Surfaces</h3>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">Complete Membership</div>
                    <div className="text-xs text-gray-400 mt-0.5">Personalize teams and experience engagement metrics.</div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">Complete Information</div>
                    <div className="text-xs text-gray-400 mt-0.5">Target questions tailored for your tech stack.</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button
                onClick={() => onNavigate('resources')}
                className="px-5 py-2.5 rounded-xl border border-white/20 hover:border-cyan-400 text-gray-200 hover:text-white text-xs font-medium transition-all"
              >
                Learn More
              </button>
            </div>
          </div>

        </div>

        {/* Bottom Row: 3 Cards (Recent Practice, Feedback Summary, Next Steps) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Bottom Card 1: Recent Practice */}
          <div className="bg-[#0d1322] border border-white/10 rounded-2xl p-6 text-left flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white">Recent Practice</h3>
                <button 
                  onClick={() => onNavigate('practice_history')}
                  className="text-xs text-blue-400 hover:text-cyan-300 transition-colors font-medium"
                >
                  View all
                </button>
              </div>

              <div className="space-y-2.5">
                {sessions.map((item, idx) => (
                  <div 
                    key={item.id}
                    onClick={() => { onSelectSession(item); onNavigate('report'); }}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer transition-all border border-transparent hover:border-indigo-500/30"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-white">Interview Practice {idx + 1}</div>
                        <div className="text-[10px] text-gray-400">{item.date}</div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-500" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Card 2: Feedback Summary */}
          <div className="bg-[#0d1322] border border-white/10 rounded-2xl p-6 text-left flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white mb-4">Feedback Summary</h3>
              
              <div className="space-y-4 text-xs">
                <div className="flex items-start space-x-2.5">
                  <MessageSquare className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-white block">Command</span>
                    <span className="text-gray-400">Your structured answers give your interview constructive direction.</span>
                  </div>
                </div>

                <div className="flex items-start space-x-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-white block">Feedback</span>
                    <span className="text-gray-400">Your strengths and areas to train feedback based on performance.</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button
                onClick={() => onNavigate('report')}
                className="px-4 py-2 rounded-xl border border-white/20 hover:border-cyan-400 text-gray-200 hover:text-white text-xs font-medium transition-all"
              >
                Learn More
              </button>
            </div>
          </div>

          {/* Bottom Card 3: Next Steps */}
          <div className="bg-[#0d1322] border border-white/10 rounded-2xl p-6 text-left flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white mb-4">Next Steps</h3>

              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer transition-all" onClick={() => onNavigate('topic_setup')}>
                  <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                  <span className="text-xs text-gray-200 font-medium">Start up your interview with AI next steps</span>
                </div>

                <div className="flex items-center space-x-3 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer transition-all" onClick={() => onNavigate('report')}>
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                  <span className="text-xs text-gray-200 font-medium">Monitor your progress for AI interview reaction</span>
                </div>

                <div className="flex items-center space-x-3 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer transition-all" onClick={() => onNavigate('resources')}>
                  <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                  <span className="text-xs text-gray-200 font-medium">Choose next steps & review learning guides</span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
