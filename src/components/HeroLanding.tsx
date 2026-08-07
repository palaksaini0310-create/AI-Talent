import React, { useState } from 'react';
import { ViewMode, InterviewSetupForm } from '../types';
import { AiOrb } from './AiOrb';
import { Users, MessageSquareText, PieChart, ArrowRight, Sparkles, CheckCircle2, ChevronDown } from 'lucide-react';

interface HeroLandingProps {
  onNavigate: (view: ViewMode) => void;
  onStartSetup: (formData: Partial<InterviewSetupForm>) => void;
  showModalInitially?: boolean;
}

export const HeroLanding: React.FC<HeroLandingProps> = ({ 
  onNavigate, 
  onStartSetup,
  showModalInitially = false 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(showModalInitially);
  const [formData, setFormData] = useState<Partial<InterviewSetupForm>>({
    firstName: 'Alex',
    email: 'alex.mercer@enterprise.ai',
    message: 'Preparing for Senior AI & RAG Engineer roles covering vector databases, multi-agent frameworks, and Kubernetes.',
    role: 'Full Stack Developer',
    level: 'Senior',
  });

  const handleSubmitModal = (e: React.FormEvent) => {
    e.preventDefault();
    onStartSetup(formData);
    setIsModalOpen(false);
    onNavigate('topic_setup');
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-[#070b14] overflow-hidden flex flex-col justify-between text-white selection:bg-cyan-500 selection:text-black">
      
      {/* Background Cosmic Particle & Lighting FX */}
      <div className="absolute top-1/4 left-10 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[150px] pointer-events-none" />
      
      {/* Subtle Star Particles */}
      <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:32px_32px] opacity-15 pointer-events-none" />

      {/* Main Hero Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 relative z-10 my-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left Column Text & CTAs */}
        <div className="lg:col-span-7 space-y-8 text-left">
          
          {/* Eyebrow Tag */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/30 text-cyan-300 text-xs font-semibold backdrop-blur-md shadow-[0_0_15px_rgba(0,242,254,0.15)]">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>AI-POWERED INTERVIEW SIMULATION</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
            Master Your Next Interview with <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-300 drop-shadow-[0_0_20px_rgba(0,242,254,0.4)]">AI-Powered Practice</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-gray-300 font-normal max-w-2xl leading-relaxed">
            Experience realistic, personalized interview simulations, receive instant feedback, and boost your confidence. Prepare for any role, anywhere, anytime.
          </p>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => onNavigate('candidate_select')}
              className="px-8 py-4 rounded-full bg-gradient-to-r from-cyan-400 via-blue-600 to-indigo-600 hover:from-cyan-300 hover:to-indigo-500 text-slate-950 font-bold text-base shadow-[0_0_30px_rgba(0,242,254,0.4)] transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center space-x-2"
            >
              <Users className="w-5 h-5 text-slate-950" />
              <span>Select Candidate & Start</span>
            </button>

            <button
              onClick={() => setIsModalOpen(true)}
              className="px-8 py-4 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 hover:border-cyan-400/50 text-gray-200 hover:text-white font-medium text-base transition-all backdrop-blur-md flex items-center space-x-2"
            >
              <span>Quick Config</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Animated AI Orb Visualizer (Matching Image 1) */}
        <div className="lg:col-span-5 flex justify-center items-center py-6">
          <div className="relative group cursor-pointer" onClick={() => setIsModalOpen(true)}>
            <AiOrb size="lg" pulsating={true} />
            
            {/* Click helper tooltip badge */}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-cyan-500/30 text-xs font-semibold text-cyan-300 shadow-lg flex items-center space-x-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>Click Orb to Start Practice</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3 Feature Callouts matching Image 1 */}
      <div className="border-t border-white/10 bg-[#060912]/80 backdrop-blur-md py-8 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="flex items-center space-x-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-cyan-500/30 transition-all">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(0,242,254,0.2)]">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-white font-semibold text-base">Personalized Scenarios</h3>
              <p className="text-gray-400 text-xs mt-0.5">Tailored questions built for your target role and seniority level.</p>
            </div>
          </div>

          <div className="flex items-center space-x-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-indigo-500/30 transition-all">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
              <MessageSquareText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-white font-semibold text-base">Real-time Feedback</h3>
              <p className="text-gray-400 text-xs mt-0.5">Instant scoring on tone, vocal confidence, and answer structure.</p>
            </div>
          </div>

          <div className="flex items-center space-x-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-purple-500/30 transition-all">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.2)]">
              <PieChart className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-white font-semibold text-base">Performance Analytics</h3>
              <p className="text-gray-400 text-xs mt-0.5">Detailed competency radar & actionable improvement suggestions.</p>
            </div>
          </div>

        </div>
      </div>

      {/* Image 2 Interview Setup Form Overlay Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#0b101d] border border-cyan-500/30 rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-[0_0_50px_rgba(0,242,254,0.2)] relative text-left">
            
            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
            >
              ✕
            </button>

            <h2 className="text-2xl font-bold text-white mb-6 tracking-tight">Interview Setup</h2>

            <form onSubmit={handleSubmitModal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* First Name */}
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">First name</label>
                  <input
                    type="text"
                    required
                    value={formData.firstName || ''}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    placeholder="First name"
                    className="w-full bg-[#121829] border border-white/10 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-all"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Email</label>
                  <input
                    type="email"
                    required
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Enter your email"
                    className="w-full bg-[#121829] border border-white/10 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Message / Goals */}
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Message / Focus Goals</label>
                <textarea
                  rows={2}
                  value={formData.message || ''}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Type your message or interview target details here..."
                  className="w-full bg-[#121829] border border-white/10 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Role selection */}
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Role selection</label>
                  <div className="relative">
                    <select
                      value={formData.role || 'Frontend Engineer'}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full bg-[#121829] border border-white/10 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white appearance-none outline-none transition-all cursor-pointer"
                    >
                      <option value="Frontend Engineer">Frontend Engineer</option>
                      <option value="Full Stack Developer">Full Stack Developer</option>
                      <option value="Product Manager">Product Manager</option>
                      <option value="Data Scientist">Data Scientist</option>
                      <option value="UX Designer">UX Designer</option>
                      <option value="System Architect">System Architect</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {/* Level selection */}
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Seniority level</label>
                  <div className="relative">
                    <select
                      value={formData.level || 'Senior'}
                      onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                      className="w-full bg-[#121829] border border-white/10 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white appearance-none outline-none transition-all cursor-pointer"
                    >
                      <option value="Entry Level">Entry Level</option>
                      <option value="Mid-Level">Mid-Level</option>
                      <option value="Senior">Senior Level</option>
                      <option value="Lead / Staff">Lead / Staff Level</option>
                      <option value="Executive">Executive</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-slate-950 font-bold text-base shadow-[0_0_25px_rgba(0,242,254,0.4)] transition-all flex items-center justify-center space-x-2"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
