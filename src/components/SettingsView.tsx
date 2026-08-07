import React, { useState } from 'react';
import { UserProfile } from '../types';
import { User, Mic, ShieldCheck, Save, Check } from 'lucide-react';

interface SettingsViewProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: Partial<UserProfile>) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  userProfile,
  onUpdateProfile
}) => {
  const [name, setName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);
  const [audioInputEnabled, setAudioInputEnabled] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({ name, email });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex-1 bg-[#070b14] p-6 sm:p-8 text-white min-h-[calc(100vh-4rem)] text-left">
      <div className="max-w-3xl mx-auto space-y-8">
        
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Candidate Settings</h1>
          <p className="text-gray-400 text-sm mt-1">Manage profile, microphone input, and AI evaluation preferences.</p>
        </div>

        <form onSubmit={handleSave} className="bg-[#0d1322] border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6">
          
          {/* Profile Section */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <User className="w-4 h-4 text-cyan-400" />
              <span>Profile Information</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#080d19] border border-white/10 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#080d19] border border-white/10 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Audio & Mic Settings */}
          <div className="pt-4 border-t border-white/10 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <Mic className="w-4 h-4 text-cyan-400" />
              <span>Audio & Voice Recognition</span>
            </h2>

            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
              <div>
                <div className="text-sm font-semibold text-white">Speech-to-Text Microphone Input</div>
                <div className="text-xs text-gray-400 mt-0.5">Enable real-time voice capture during live simulation.</div>
              </div>

              <button
                type="button"
                onClick={() => setAudioInputEnabled(!audioInputEnabled)}
                className={`w-12 h-6 rounded-full transition-colors relative ${
                  audioInputEnabled ? 'bg-cyan-500' : 'bg-gray-700'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
                  audioInputEnabled ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>
          </div>

          {/* Save Button */}
          <div className="pt-4">
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm shadow-[0_0_20px_rgba(99,102,241,0.4)] flex items-center space-x-2"
            >
              {saved ? <Check className="w-4 h-4 text-emerald-400" /> : <Save className="w-4 h-4" />}
              <span>{saved ? 'Settings Saved!' : 'Save Changes'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
