import React, { useState } from 'react';
import { ViewMode } from '../types';
import { Check, Sparkles, ShieldCheck, Zap, Award, User, Lock, Mail, ArrowRight } from 'lucide-react';

interface NavModalsProps {
  activeModal: 'solutions' | 'pricing' | 'about' | 'login' | null;
  onClose: () => void;
  onLoginSuccess: (email: string) => void;
  onNavigate: (view: ViewMode) => void;
}

export const NavModals: React.FC<NavModalsProps> = ({
  activeModal,
  onClose,
  onLoginSuccess,
  onNavigate
}) => {
  const [loginEmail, setLoginEmail] = useState('sonnith@gmail.com');
  const [loginPassword, setLoginPassword] = useState('••••••••');

  if (!activeModal) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLoginSuccess(loginEmail);
    onClose();
    onNavigate('dashboard');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-200 text-white">
      <div className="bg-[#0b101d] border border-white/10 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-[0_0_50px_rgba(0,242,254,0.15)] relative text-left overflow-hidden">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors"
        >
          ✕
        </button>

        {/* SOLUTIONS MODAL */}
        {activeModal === 'solutions' && (
          <div className="space-y-6">
            <div className="flex items-center space-x-2 text-cyan-400 font-semibold text-xs uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>Enterprise AI Interview Solutions</span>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-white">Built for Candidates & Hiring Teams</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-sm">01</div>
                <h3 className="font-bold text-white text-base">Candidate Practice</h3>
                <p className="text-xs text-gray-300">Simulate real-world interviewer pressure with instant AI feedback on tone, clarity, and depth.</p>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm">02</div>
                <h3 className="font-bold text-white text-base">Role-Specific Benchmarks</h3>
                <p className="text-xs text-gray-300">Targeted scenarios across Frontend, Backend, Product Management, System Design, and Case Studies.</p>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-sm">03</div>
                <h3 className="font-bold text-white text-base">Real-time Speech Metrics</h3>
                <p className="text-xs text-gray-300">Vocal tone analysis, confidence evaluation, filler word detection, and structural scoring.</p>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold text-sm">04</div>
                <h3 className="font-bold text-white text-base">Recruiter Analytics</h3>
                <p className="text-xs text-gray-300">Candidate readiness scores, standardized evaluation metrics, and interview summary reports.</p>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => { onClose(); onNavigate('topic_setup'); }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 font-bold text-sm shadow-[0_0_20px_rgba(99,102,241,0.4)]"
              >
                Try Free Simulation
              </button>
            </div>
          </div>
        )}

        {/* PRICING MODAL */}
        {activeModal === 'pricing' && (
          <div className="space-y-6">
            <div className="flex items-center space-x-2 text-cyan-400 font-semibold text-xs uppercase tracking-wider">
              <Zap className="w-4 h-4" />
              <span>Transparent Pricing</span>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-white">Choose Your Plan</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {/* Pro Plan */}
              <div className="p-5 rounded-2xl bg-gradient-to-b from-blue-900/30 to-[#121829] border border-blue-500/40 space-y-4 relative">
                <div className="text-xs font-semibold text-cyan-400">MOST POPULAR</div>
                <div className="text-xl font-bold text-white">Pro Candidate</div>
                <div className="text-3xl font-extrabold text-white">$19 <span className="text-xs text-gray-400 font-normal">/ month</span></div>
                <ul className="space-y-2 text-xs text-gray-300">
                  <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-cyan-400" /><span>Unlimited AI Interviews</span></li>
                  <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-cyan-400" /><span>Real-time Speech & Tone Analysis</span></li>
                  <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-cyan-400" /><span>Detailed Competency Reports</span></li>
                </ul>
                <button
                  onClick={() => { onClose(); onNavigate('topic_setup'); }}
                  className="w-full py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-bold text-xs"
                >
                  Get Started
                </button>
              </div>

              {/* Enterprise Plan */}
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                <div className="text-xs font-semibold text-purple-400">FOR RECRUITERS</div>
                <div className="text-xl font-bold text-white">Enterprise Talent</div>
                <div className="text-3xl font-extrabold text-white">$99 <span className="text-xs text-gray-400 font-normal">/ month</span></div>
                <ul className="space-y-2 text-xs text-gray-300">
                  <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-purple-400" /><span>Custom Company Questions</span></li>
                  <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-purple-400" /><span>Team Candidate Dashboards</span></li>
                  <li className="flex items-center space-x-2"><Check className="w-3.5 h-3.5 text-purple-400" /><span>Dedicated Account Manager</span></li>
                </ul>
                <button
                  onClick={() => { onClose(); onNavigate('dashboard'); }}
                  className="w-full py-2.5 rounded-xl border border-white/20 hover:border-cyan-400 text-white font-medium text-xs"
                >
                  Contact Sales
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ABOUT MODAL */}
        {activeModal === 'about' && (
          <div className="space-y-6">
            <div className="flex items-center space-x-2 text-cyan-400 font-semibold text-xs uppercase tracking-wider">
              <Award className="w-4 h-4" />
              <span>About AI Talent</span>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-white">Next-Generation Interview Prep</h2>

            <p className="text-sm text-gray-300 leading-relaxed">
              AI Talent was designed to bridge the gap between technical expertise and interview performance. Powered by cutting-edge Gemini models, our platform provides candidates with hyper-realistic interview simulations, objective feedback, and actionable improvement roadmaps.
            </p>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs text-gray-300">
              <div className="font-bold text-white text-sm">Key Features:</div>
              <div>• <strong>Gemini AI Intelligence:</strong> Server-side context analysis for customized technical and behavioral questions.</div>
              <div>• <strong>Instant Audio Evaluation:</strong> Vocal confidence and tone assessment.</div>
              <div>• <strong>Readiness Score Tracker:</strong> Measure progress session over session.</div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm"
            >
              Close
            </button>
          </div>
        )}

        {/* LOGIN MODAL */}
        {activeModal === 'login' && (
          <div className="space-y-6">
            <div className="flex items-center space-x-2 text-cyan-400 font-semibold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Welcome Back</span>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-white">Login to Candidate Dashboard</h2>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Email address</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-[#121829] border border-white/10 focus:border-cyan-400 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white outline-none"
                  />
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-[#121829] border border-white/10 focus:border-cyan-400 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white outline-none"
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-bold text-sm shadow-[0_0_20px_rgba(99,102,241,0.5)] flex items-center justify-center space-x-2"
                >
                  <span>Sign In & Open Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};
