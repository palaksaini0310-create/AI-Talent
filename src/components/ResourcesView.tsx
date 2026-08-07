import React from 'react';
import { ViewMode } from '../types';
import { learningResources } from '../data/mockData';
import { BookOpen, Video, Headphones, ExternalLink, ArrowRight, Sparkles } from 'lucide-react';

interface ResourcesViewProps {
  onNavigate: (view: ViewMode) => void;
}

export const ResourcesView: React.FC<ResourcesViewProps> = ({ onNavigate }) => {
  return (
    <div className="flex-1 bg-[#070b14] p-6 sm:p-8 text-white min-h-[calc(100vh-4rem)] text-left">
      <div className="max-w-5xl mx-auto space-y-8">
        
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Interview Preparation Resources</h1>
          <p className="text-gray-400 text-sm mt-1">Curated guides, vocal training exercises, and STAR method cheat sheets.</p>
        </div>

        {/* Resources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {learningResources.map((item) => (
            <div 
              key={item.id} 
              className="bg-[#0d1322] border border-white/10 rounded-2xl p-6 flex flex-col justify-between space-y-4 hover:border-cyan-500/40 transition-all shadow-[0_0_20px_rgba(0,242,254,0.05)]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
                    {item.category}
                  </span>
                  <span className="text-xs text-gray-400 font-mono">{item.duration}</span>
                </div>

                <h3 className="text-base font-bold text-white leading-snug">{item.title}</h3>
                <p className="text-xs text-gray-300 leading-relaxed">{item.description}</p>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => onNavigate('topic_setup')}
                  className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-cyan-300 hover:text-white transition-all flex items-center justify-center space-x-1.5"
                >
                  <span>Practice Scenario</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* STAR Method Guide Banner */}
        <div className="bg-gradient-to-r from-blue-900/40 via-indigo-900/40 to-purple-900/40 border border-indigo-500/30 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-cyan-300 text-xs font-bold uppercase">
              <Sparkles className="w-4 h-4" />
              <span>Recommended Framework</span>
            </div>
            <h3 className="text-xl font-bold text-white">The STAR Method Cheatsheet</h3>
            <p className="text-xs text-gray-300 max-w-xl">
              <strong>Situation:</strong> Set the scene context. <br />
              <strong>Task:</strong> Describe your specific responsibility. <br />
              <strong>Action:</strong> Explain the exact steps you personally took. <br />
              <strong>Result:</strong> Share measurable business outcomes and key learnings.
            </p>
          </div>

          <button
            onClick={() => onNavigate('topic_setup')}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs shrink-0 shadow-[0_0_20px_rgba(99,102,241,0.4)]"
          >
            Practice STAR Method Now
          </button>
        </div>

      </div>
    </div>
  );
};
