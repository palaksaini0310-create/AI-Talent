import React, { useState, useEffect, useRef } from 'react';
import { ViewMode, AnswerEvaluation, FeedbackReport } from '../types';
import { CANDIDATE_PROFILES, CandidateProfile } from '../data/cohortData';
import { AiOrb } from './AiOrb';
import { Mic, MicOff, Send, ArrowRight, RefreshCw, Sparkles, CheckCircle2, AlertTriangle, PlayCircle, ChevronDown, ChevronUp, UserCheck, Users, Award, BookOpen, Target } from 'lucide-react';

interface LiveAgentInterviewScreenProps {
  candidate: CandidateProfile;
  onNavigate: (view: ViewMode) => void;
  onCompleteSessionWithFeedback?: (feedback: any, qaPairs?: { question: string; answer: string }[]) => void;
  onSelectCandidate?: (candidate: CandidateProfile) => void;
}

interface MessageItem {
  sender: 'interviewer' | 'candidate';
  text: string;
}

export function extractQAPairsFromMessages(msgs: MessageItem[]) {
  const qaPairs: { question: string; answer: string }[] = [];
  let lastQuestion = '';

  for (const m of msgs) {
    if (m.sender === 'interviewer') {
      lastQuestion = m.text;
    } else if (m.sender === 'candidate' && lastQuestion) {
      qaPairs.push({
        question: lastQuestion,
        answer: m.text
      });
      lastQuestion = '';
    }
  }
  return qaPairs;
}

export const LiveAgentInterviewScreen: React.FC<LiveAgentInterviewScreenProps> = ({
  candidate,
  onNavigate,
  onCompleteSessionWithFeedback,
  onSelectCandidate
}) => {
  const [sessionId, setSessionId] = useState<string>(`session-${Date.now()}`);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [questionCount, setQuestionCount] = useState<number>(1);
  const [isDone, setIsDone] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<any>(null);
  const [showCandidateDropdown, setShowCandidateDropdown] = useState<boolean>(false);

  const [currentInput, setCurrentInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);

  // Live Metrics state
  const [liveConfidence, setLiveConfidence] = useState<number>(82);
  const [liveTone, setLiveTone] = useState<number>(88);

  // Speech Recognition Ref
  const recognitionRef = useRef<any>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Initialize or restart Session when Candidate changes
  useEffect(() => {
    startInterviewSession(candidate);
  }, [candidate.member.id]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startInterviewSession = async (targetCandidate: CandidateProfile = candidate) => {
    setIsLoading(true);
    setMessages([]);
    setQuestionCount(1);
    setIsDone(false);
    setFeedback(null);
    const newSessionId = `session-${Date.now()}`;
    setSessionId(newSessionId);

    try {
      const res = await fetch('/api/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: newSessionId,
          candidate: targetCandidate
        })
      });

      const data = await res.json();
      if (data.reply) {
        setMessages([{ sender: 'interviewer', text: data.reply }]);
      }
    } catch (e) {
      console.error('Failed to start interview', e);
      setMessages([{
        sender: 'interviewer',
        text: `Welcome ${targetCandidate.member.name}! Let's begin your AI Cohort technical interview. As a ${targetCandidate.member.jobRole}, how did you approach text embeddings and chunking strategy on Day 7?`
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwitchCandidate = (newCand: CandidateProfile) => {
    setShowCandidateDropdown(false);
    if (onSelectCandidate) {
      onSelectCandidate(newCand);
    }
    startInterviewSession(newCand);
  };
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          setCurrentInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };

      recognition.onerror = (err: any) => {
        console.warn('Speech Recognition error:', err);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is supported in Chrome or Edge. You can type your answer in the box below!');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (e) {
        console.warn('Speech recognition start error', e);
        setIsRecording(false);
      }
    }
  };

  const handleSendResponse = async () => {
    if (!currentInput.trim() || isLoading) return;

    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }

    const userMsgText = currentInput.trim();
    setCurrentInput('');
    const newMsgs: MessageItem[] = [...messages, { sender: 'candidate', text: userMsgText }];
    setMessages(newMsgs);

    // Update heuristics metrics
    const len = userMsgText.length;
    setLiveConfidence(Math.min(98, Math.max(70, 75 + Math.floor(len / 12))));
    setLiveTone(Math.min(95, Math.max(72, 80 + Math.floor(len / 15))));

    setIsLoading(true);

    try {
      const res = await fetch('/api/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          message: userMsgText
        })
      });

      const data = await res.json();
      let updatedMsgs = newMsgs;

      if (data.reply) {
        updatedMsgs = [...newMsgs, { sender: 'interviewer', text: data.reply }];
        setMessages(updatedMsgs);
      }

      if (data.done) {
        setIsDone(true);
        const qaPairs = extractQAPairsFromMessages(updatedMsgs);
        if (data.feedback) {
          const fullFb = { ...data.feedback, qaPairs };
          setFeedback(fullFb);
          if (onCompleteSessionWithFeedback) {
            onCompleteSessionWithFeedback(fullFb, qaPairs);
          }
        }
      } else {
        setQuestionCount((prev) => Math.min(8, prev + 1));
      }
    } catch (e) {
      console.error('Error sending message', e);
      const nextQNum = questionCount + 1;
      const fallbackTopicMap: Record<number, string> = {
        2: "Thank you for explaining that. For Question 2 (Vector Search & Indexing): How did you decide on index type (HNSW vs IVF) and chunk overlap size in your vector database?",
        3: "Good points. Question 3 (Advanced RAG): How do you re-rank or filter retrieved chunks to reduce hallucination and context noise?",
        4: "Understood. Question 4 (Function Calling & Tooling): How do you validate JSON schema parameters when agents interact with external APIs?",
        5: "Thanks. Question 5 (Agentic Loops): How do you control state transitions and prevent runaway execution loops in autonomous agents?",
        6: "Great insight. Question 6 (Multi-Agent Systems): How do you route sub-tasks between specialized worker agents and aggregate results?",
        7: "Got it. Question 7 (Model Context Protocol): How do you manage authorization and rate limits when serving tools via MCP?",
        8: "Thank you. Final Question 8 (Kubernetes & Production Deployment): How do you configure GPU autoscaling and latency monitoring for production AI endpoints?"
      };
      const fallbackText = fallbackTopicMap[nextQNum] || `Thank you. Question ${nextQNum}: How did you manage error handling and latency optimization in your AI pipeline?`;
      const fallbackMsgs = [...newMsgs, { sender: 'interviewer' as const, text: fallbackText }];
      setMessages(fallbackMsgs);
      setQuestionCount((prev) => Math.min(8, prev + 1));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#060912] flex flex-col items-center justify-between p-4 sm:p-8 text-white relative overflow-hidden">
      
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Top Center: Glowing AI Agent Orb */}
      <div className="pt-2 pb-4 relative z-10 flex flex-col items-center">
        <AiOrb size="md" pulsating={isRecording || isLoading} />
      </div>

      {/* Main Glassmorphic Central Card */}
      <div className="max-w-4xl w-full bg-[#0d1322]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 shadow-[0_0_50px_rgba(0,242,254,0.15)] relative z-10 space-y-6">
        
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-4 gap-3 relative z-30">
          
          {/* Candidate Profile Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowCandidateDropdown(!showCandidateDropdown)}
              className="flex items-center space-x-3 bg-white/5 hover:bg-white/10 border border-white/15 px-3 py-2 rounded-xl transition-all group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 text-white font-bold flex items-center justify-center text-sm shrink-0 shadow-md">
                {candidate.member.name.charAt(0)}
              </div>
              <div className="text-left">
                <div className="text-xs text-gray-400 font-medium flex items-center space-x-1">
                  <span>Candidate giving interview:</span>
                  <ChevronDown className="w-3.5 h-3.5 text-cyan-400 group-hover:translate-y-0.5 transition-transform" />
                </div>
                <div className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors flex items-center space-x-1.5">
                  <span>{candidate.member.name}</span>
                  <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full font-mono font-normal">
                    {candidate.member.jobRole}
                  </span>
                </div>
              </div>
            </button>

            {/* Candidate Dropdown Menu */}
            {showCandidateDropdown && (
              <div className="absolute left-0 top-full mt-2 w-80 bg-[#0d1322] border border-cyan-500/30 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] z-50 p-2 space-y-1 backdrop-blur-2xl">
                <div className="px-3 py-2 text-[11px] font-bold text-cyan-400 uppercase tracking-wider border-b border-white/10 flex items-center justify-between">
                  <span>Select Cohort Candidate</span>
                  <Users className="w-3.5 h-3.5 text-gray-400" />
                </div>
                <div className="max-h-64 overflow-y-auto space-y-1 pt-1 pr-1">
                  {CANDIDATE_PROFILES.map((c) => {
                    const isSelected = candidate.member.id === c.member.id;
                    return (
                      <button
                        key={c.member.id}
                        type="button"
                        onClick={() => handleSwitchCandidate(c)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center space-x-3 transition-all ${
                          isSelected
                            ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-white border border-cyan-500/40 font-bold'
                            : 'text-gray-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <div className={`w-7 h-7 rounded-full font-bold flex items-center justify-center text-xs shrink-0 ${
                          isSelected ? 'bg-cyan-400 text-black' : 'bg-white/10 text-cyan-300'
                        }`}>
                          {c.member.name.charAt(0)}
                        </div>
                        <div className="truncate flex-1">
                          <div className="truncate font-semibold">{c.member.name}</div>
                          <div className="text-[10px] text-gray-400 truncate">{c.member.jobRole} • {c.member.yearsExperience} yrs exp</div>
                        </div>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2 justify-between sm:justify-end">
            <button
              onClick={() => startInterviewSession(candidate)}
              className="text-xs text-gray-400 hover:text-cyan-300 flex items-center space-x-1 bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-full transition-all"
              title="Restart session with current candidate"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Restart Session</span>
            </button>

            <span className="text-xs font-semibold text-cyan-400 tracking-wider uppercase bg-cyan-500/10 px-3 py-1.5 rounded-full border border-cyan-500/20">
              Question {questionCount} of 8
            </span>
          </div>
        </div>

        {/* Live Metrics Bar */}
        <div className="grid grid-cols-2 gap-4 bg-black/40 p-4 rounded-2xl border border-white/5">
          <div className="space-y-1 text-left">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-gray-300">Confidence Metric</span>
              <span className="text-cyan-400 font-mono">{liveConfidence}%</span>
            </div>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-cyan-400 to-teal-400 transition-all duration-500 rounded-full" style={{ width: `${liveConfidence}%` }} />
            </div>
          </div>

          <div className="space-y-1 text-left">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-gray-300">Tone Analysis</span>
              <span className="text-indigo-400 font-mono">{liveTone}% (Professional)</span>
            </div>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500 rounded-full" style={{ width: `${liveTone}%` }} />
            </div>
          </div>
        </div>

        {/* Chat Transcript Area */}
        <div className="h-72 overflow-y-auto space-y-4 pr-2 text-left">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.sender === 'candidate' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                m.sender === 'candidate'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-none shadow-lg'
                  : 'bg-[#121829] border border-white/10 text-gray-200 rounded-tl-none shadow-md'
              }`}>
                <div className="font-bold text-[10px] text-cyan-300 uppercase tracking-wider mb-1">
                  {m.sender === 'candidate' ? candidate.member.name : 'AI Cohort Technical Interviewer'}
                </div>
                <div>{m.text}</div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-[#121829] border border-white/10 rounded-2xl rounded-tl-none p-4 text-xs text-cyan-300 flex items-center space-x-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Analyzing response & generating follow-up...</span>
              </div>
            </div>
          )}
          <div ref={chatBottomRef} />
        </div>

        {/* Candidate Input Controls or Final Feedback Display */}
        {!isDone ? (
          <div className="space-y-3 pt-2">
            <div className="relative">
              <textarea
                rows={2}
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                placeholder="Speak or type your answer to the interviewer..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendResponse();
                  }
                }}
                className="w-full bg-[#080d19] border border-white/10 focus:border-cyan-400 rounded-2xl p-4 pr-12 text-xs sm:text-sm text-white placeholder-gray-500 outline-none transition-all resize-none"
              />

              <button
                onClick={handleSendResponse}
                disabled={isLoading || !currentInput.trim()}
                className="absolute right-3 bottom-3.5 p-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 transition-all disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={toggleRecording}
                className={`px-5 py-2.5 rounded-full text-xs font-semibold transition-all flex items-center space-x-2 ${
                  isRecording 
                    ? 'bg-red-600 text-white animate-pulse' 
                    : 'bg-white/5 border border-white/10 text-gray-300 hover:text-white'
                }`}
              >
                {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span>{isRecording ? 'Stop Recording' : 'Voice Input'}</span>
              </button>

              <button
                onClick={() => onNavigate('cohort_candidates')}
                className="text-xs text-gray-400 hover:text-white"
              >
                End Session Early
              </button>
            </div>
          </div>
        ) : (
          /* Final Feedback Report Display directly after final question */
          <div className="bg-[#080d19] border border-cyan-500/30 rounded-2xl p-6 text-left space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-4 gap-3">
              <div>
                <div className="flex items-center space-x-2 text-cyan-400 font-bold text-base">
                  <Sparkles className="w-5 h-5" />
                  <span>Candidate Technical Feedback Report</span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  Performance assessment for <strong className="text-cyan-300">{candidate.member.name}</strong> ({candidate.member.jobRole})
                </p>
              </div>

              {feedback?.readinessLevel && (
                <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 text-xs font-bold self-start sm:self-auto">
                  <Award className="w-3.5 h-3.5" />
                  <span>{feedback.readinessLevel}</span>
                </div>
              )}
            </div>

            {feedback && (
              <div className="space-y-6 text-xs">
                {/* Score Ring & Interview Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center bg-[#0c1222] p-4 rounded-xl border border-white/10">
                  <div className="flex flex-col items-center justify-center p-2 border-b md:border-b-0 md:border-r border-white/10">
                    <div className="relative flex items-center justify-center">
                      <svg className="w-24 h-24 transform -rotate-90">
                        <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="6" className="text-gray-800" fill="transparent" />
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          stroke="url(#scoreGlow)"
                          strokeWidth="6"
                          strokeDasharray={251.2}
                          strokeDashoffset={251.2 - (251.2 * (feedback.overallScore || 82)) / 100}
                          strokeLinecap="round"
                          fill="transparent"
                        />
                        <defs>
                          <linearGradient id="scoreGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#06b6d4" />
                            <stop offset="100%" stopColor="#3b82f6" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-2xl font-extrabold text-white tracking-tight">
                          {feedback.overallScore || 82}<span className="text-xs text-gray-400 font-normal">/100</span>
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mt-1">Overall Score</span>
                  </div>

                  <div className="md:col-span-3 space-y-1 text-left">
                    <div className="font-bold text-cyan-400 flex items-center space-x-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Interview Summary</span>
                    </div>
                    <p className="text-gray-200 leading-relaxed text-xs">
                      {feedback.interviewSummary || feedback.summary}
                    </p>
                  </div>
                </div>

                {/* Strengths & Weaknesses Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
                    <div className="font-bold text-emerald-400 flex items-center space-x-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Demonstrated Strengths</span>
                    </div>
                    <ul className="space-y-1.5 text-gray-300">
                      {(feedback.strengths || ["Demonstrated solid technical understanding."]).map((s: string, i: number) => (
                        <li key={i} className="flex items-start space-x-1.5">
                          <span className="text-emerald-400 font-bold">•</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-2">
                    <div className="font-bold text-amber-400 flex items-center space-x-1.5">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Identified Weaknesses & Gaps</span>
                    </div>
                    <ul className="space-y-1.5 text-gray-300">
                      {(feedback.weaknesses || feedback.gaps || ["Could elaborate further on system scale trade-offs."]).map((w: string, i: number) => (
                        <li key={i} className="flex items-start space-x-1.5">
                          <span className="text-amber-400 font-bold">•</span>
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Topics to Revise & Personalized Recommendations */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 space-y-2">
                    <div className="font-bold text-indigo-400 flex items-center space-x-1.5">
                      <BookOpen className="w-4 h-4" />
                      <span>Topics to Revise</span>
                    </div>
                    <ul className="space-y-1.5 text-gray-300">
                      {(feedback.topicsToRevise || ["Vector Search Indexing", "Latency Benchmarking"]).map((topic: string, i: number) => (
                        <li key={i} className="flex items-center space-x-2 bg-indigo-500/10 p-2 rounded-lg border border-indigo-500/20">
                          <Target className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          <span className="text-indigo-200 font-medium">{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 space-y-2">
                    <div className="font-bold text-blue-400 flex items-center space-x-1.5">
                      <Sparkles className="w-4 h-4" />
                      <span>Personalized Recommendations</span>
                    </div>
                    <ul className="space-y-1.5 text-gray-300">
                      {(feedback.recommendations || feedback.next || ["Practice system design trade-off discussions."]).map((rec: string, i: number) => (
                        <li key={i} className="flex items-start space-x-1.5">
                          <span className="text-blue-400 font-bold">•</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Turn-by-Turn Adaptive Question Breakdown */}
                {(() => {
                  const turns = feedback?.turns;
                  const qaPairs = feedback?.qaPairs || extractQAPairsFromMessages(messages);
                  if ((!turns || turns.length === 0) && (!qaPairs || qaPairs.length === 0)) return null;

                  return (
                    <div className="p-4 sm:p-5 rounded-2xl bg-black/50 border border-white/10 text-left space-y-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                        <div className="font-bold text-cyan-400 flex items-center space-x-2 text-sm">
                          <BookOpen className="w-4 h-4 text-cyan-400" />
                          <span>Turn-by-Turn Adaptive Evaluation Breakdown</span>
                        </div>
                        <span className="text-[10px] text-cyan-300 bg-cyan-500/10 px-2.5 py-0.5 rounded-full border border-cyan-500/20 font-mono">
                          {turns?.length || qaPairs.length} Turns Completed
                        </span>
                      </div>

                      {turns && turns.length > 0 ? (
                        <div className="space-y-3.5">
                          {turns.map((turn: any, i: number) => {
                            const adaptBadgeMap: Record<string, { label: string; style: string }> = {
                              simplified_basics: { label: "Simplified Basics", style: "bg-amber-500/10 border-amber-500/30 text-amber-300" },
                              short_clarification: { label: "Short Clarification", style: "bg-blue-500/10 border-blue-500/30 text-blue-300" },
                              probe_missing: { label: "Probe Missing Concept", style: "bg-purple-500/10 border-purple-500/30 text-purple-300" },
                              increased_difficulty: { label: "Increased Difficulty", style: "bg-emerald-500/10 border-emerald-500/30 text-emerald-300" },
                              topic_pivot: { label: "Topic Transition", style: "bg-cyan-500/10 border-cyan-500/30 text-cyan-300" }
                            };

                            const adaptInfo = adaptBadgeMap[turn.adaptationType] || { label: "Adaptive Follow-up", style: "bg-indigo-500/10 border-indigo-500/30 text-indigo-300" };
                            const scoreColor = (turn.overallTurnScore || 70) >= 80 ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" : (turn.overallTurnScore || 70) >= 60 ? "text-amber-400 bg-amber-500/10 border-amber-500/30" : "text-rose-400 bg-rose-500/10 border-rose-500/30";

                            return (
                              <div key={i} className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-1.5">
                                  <div className="flex items-center space-x-2">
                                    <span className="text-[11px] font-mono font-bold text-cyan-400">Turn {turn.turnNumber || i + 1}:</span>
                                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${adaptInfo.style}`}>
                                      {adaptInfo.label}
                                    </span>
                                  </div>
                                  <div className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full border ${scoreColor}`}>
                                    Score: {turn.overallTurnScore || 70}/100
                                  </div>
                                </div>

                                <div>
                                  <span className="text-[11px] text-gray-400 block mb-0.5 font-medium">Interviewer Question:</span>
                                  <div className="text-xs font-bold text-white leading-relaxed">"{turn.questionAsked}"</div>
                                </div>

                                <div className="p-2.5 rounded bg-black/60 text-xs text-gray-200 font-mono border border-white/5">
                                  <span className="text-cyan-400 font-sans font-semibold block mb-0.5 text-[11px]">
                                    {candidate.member.name}'s Response:
                                  </span>
                                  "{turn.candidateAnswer}"
                                </div>

                                {turn.reasonForFollowUp && (
                                  <div className="p-2.5 rounded bg-indigo-950/30 border border-indigo-500/20 text-[11px] text-indigo-200 leading-relaxed">
                                    <span className="font-semibold text-indigo-400 block flex items-center space-x-1 mb-0.5">
                                      <Sparkles className="w-3 h-3 text-indigo-400 inline mr-1" />
                                      Why Next Question Was Adapted:
                                    </span>
                                    <span>{turn.reasonForFollowUp}</span>
                                  </div>
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                                  {turn.strengths && turn.strengths.length > 0 && (
                                    <div className="p-2 rounded bg-emerald-950/20 border border-emerald-500/20 text-emerald-300">
                                      <span className="font-semibold text-emerald-400 block text-[10px]">Turn Strengths:</span>
                                      <ul className="list-disc list-inside space-y-0.5">
                                        {turn.strengths.map((st: string, idx: number) => (
                                          <li key={idx}>{st}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}

                                  {turn.missingConcepts && turn.missingConcepts.length > 0 && (
                                    <div className="p-2 rounded bg-rose-950/20 border border-rose-500/20 text-rose-300">
                                      <span className="font-semibold text-rose-400 block text-[10px]">Missing Concepts:</span>
                                      <ul className="list-disc list-inside space-y-0.5">
                                        {turn.missingConcepts.map((mc: string, idx: number) => (
                                          <li key={idx}>{mc}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {qaPairs.map((pair: { question: string; answer: string }, i: number) => (
                            <div key={i} className="p-3 rounded-lg bg-white/5 border border-white/5 space-y-1.5">
                              <div className="text-[11px] font-semibold text-cyan-400">Question {i + 1}:</div>
                              <div className="text-xs font-bold text-white leading-relaxed">"{pair.question}"</div>
                              <div className="p-2.5 rounded bg-black/60 text-xs text-gray-200 font-mono mt-1 border border-white/5">
                                <span className="text-cyan-400 font-sans font-semibold block mb-0.5 text-[11px]">
                                  {candidate.member.name}'s Response:
                                </span>
                                "{pair.answer}"
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                onClick={() => startInterviewSession(candidate)}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 font-semibold text-xs text-gray-300 hover:text-white transition-all flex items-center space-x-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Re-interview {candidate.member.name.split(' ')[0]}</span>
              </button>

              <button
                onClick={() => onNavigate('cohort_candidates')}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 font-bold text-xs text-white shadow-lg shadow-cyan-500/20 hover:brightness-110 transition-all flex items-center space-x-2"
              >
                <span>Back to Candidates Roster</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
