import React from 'react';

interface AiOrbProps {
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  pulsating?: boolean;
}

export const AiOrb: React.FC<AiOrbProps> = ({ 
  size = 'md', 
  pulsating = true 
}) => {
  const sizeClasses = {
    sm: 'w-24 h-24 text-lg',
    md: 'w-48 h-48 text-2xl',
    lg: 'w-72 h-72 text-4xl',
  }[size];

  return (
    <div className={`relative flex items-center justify-center select-none ${sizeClasses}`}>
      {/* Outer ambient glow */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-600/40 via-cyan-500/30 to-purple-600/40 blur-2xl animate-pulse" />

      {/* Orbit Ring 1 - Counter Clockwise */}
      <div className="absolute inset-[-12%] rounded-full border border-cyan-500/20 animate-[spin_12s_linear_infinite_reverse]">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#00f2fe]" />
      </div>

      {/* Orbit Ring 2 - Clockwise */}
      <div className="absolute inset-[-25%] rounded-full border border-indigo-500/30 border-dashed animate-[spin_20s_linear_infinite]">
        <div className="absolute bottom-2 right-4 w-2.5 h-2.5 rounded-full bg-indigo-400 shadow-[0_0_12px_#6366f1]" />
        <div className="absolute top-4 left-4 w-1.5 h-1.5 rounded-full bg-purple-400 shadow-[0_0_8px_#a855f7]" />
      </div>

      {/* Tech Circuit SVG Overlay */}
      <svg 
        className="absolute inset-0 w-full h-full animate-[spin_30s_linear_infinite] opacity-60 pointer-events-none" 
        viewBox="0 0 200 200" 
        fill="none"
      >
        <circle cx="100" cy="100" r="90" stroke="currentColor" strokeWidth="1" className="text-cyan-500/30" strokeDasharray="4 8" />
        <circle cx="100" cy="100" r="70" stroke="currentColor" strokeWidth="1.5" className="text-blue-500/40" />
        <circle cx="100" cy="100" r="50" stroke="currentColor" strokeWidth="1" className="text-indigo-400/50" strokeDasharray="12 6" />
        <path d="M 100 10 L 100 30 M 100 170 L 100 190 M 10 100 L 30 100 M 170 100 L 190 100" stroke="#00f2fe" strokeWidth="1.5" opacity="0.6" />
      </svg>

      {/* Main Core Glowing Orb */}
      <div className={`relative z-10 w-full h-full rounded-full bg-gradient-to-br from-blue-900/90 via-indigo-950/95 to-purple-950/90 border border-cyan-400/50 shadow-[0_0_40px_rgba(0,242,254,0.35),inset_0_0_30px_rgba(99,102,241,0.5)] flex items-center justify-center overflow-hidden ${pulsating ? 'animate-[pulse_3s_easeInOut_infinite]' : ''}`}>
        
        {/* Core Refraction & Highlight */}
        <div className="absolute -top-1/4 -left-1/4 w-3/4 h-3/4 rounded-full bg-gradient-to-br from-cyan-300/30 to-transparent blur-md" />
        
        {/* Glowing Center Label */}
        <span className="font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-white to-blue-200 drop-shadow-[0_0_12px_rgba(0,242,254,0.8)]">
          AI
        </span>
      </div>
    </div>
  );
};
