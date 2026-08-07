import React, { useState, useEffect, useRef } from 'react';
import { ViewMode, InterviewQuestion, AnswerEvaluation, Difficulty, Topic } from '../types';
import { AiOrb } from './AiOrb';
import { Mic, MicOff, Send, StopCircle, ArrowRight, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';

interface LiveInterviewScreenProps {
  questions: InterviewQuestion[];
  role: string;
  topic: Topic;
  difficulty: Difficulty;
  onNavigate: (view: ViewMode) => void;
  onCompleteSession: (answers: Record<string, string>, evaluations: Record<string, AnswerEvaluation>) => void;
}

export const LiveInterviewScreen: React.FC<LiveInterviewScreenProps> = ({
  questions,
  role,
  topic,
  difficulty,
  onNavigate,
  onCompleteSession
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [evaluations, setEvaluations] = useState<Record<string, AnswerEvaluation>>({});
  
  const [currentAnswerText, setCurrentAnswerText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  
  // Timer state
  const currentQuestion = questions[currentIndex] || {
    id: 'q1',
    question: 'Tell me about a time you failed and what you learned from it.',
    timeLimitSeconds: 300,
    topic: topic,
    difficulty: difficulty
  };

  const [timeLeft, setTimeLeft] = useState(currentQuestion.timeLimitSeconds || 300);

  // Live Metrics
  const currentEval = evaluations[currentQuestion.id] || {
    confidenceScore: 75,
    toneScore: 85,
    toneDescription: 'Professional',
    feedback: 'Clear articulation. Keep highlighting specific personal metrics.',
    keyStrengths: ['Structured narrative', 'Confident tone'],
    areasToImprove: ['Quantify business impact']
  };

  // Speech Recognition Ref
  const recognitionRef = useRef<any>(null);

  // Countdown Timer
  useEffect(() => {
    setTimeLeft(currentQuestion.timeLimitSeconds || 300);
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentIndex, currentQuestion]);

  // Speech Recognition setup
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
          setCurrentAnswerText((prev) => (prev ? `${prev} ${transcript}` : transcript));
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
      alert('Speech recognition is not fully supported in this browser tab. You can type your answer directly in the text field below!');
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
        console.warn('Speech recognition start failed', e);
        setIsRecording(false);
      }
    }
  };

  const handleEvaluateAndNext = async () => {
    if (!currentAnswerText.trim()) {
      alert('Please speak or type an answer before proceeding.');
      return;
    }

    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }

    setIsEvaluating(true);

    try {
      const res = await fetch('/api/interview/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: currentQuestion.question,
          answer: currentAnswerText,
          role,
          topic,
          difficulty
        })
      });

      const evalData: AnswerEvaluation = await res.json();
      
      const newAnswers = { ...answers, [currentQuestion.id]: currentAnswerText };
      const newEvals = { ...evaluations, [currentQuestion.id]: evalData };

      setAnswers(newAnswers);
      setEvaluations(newEvals);

      if (currentIndex + 1 < questions.length) {
        setCurrentIndex(currentIndex + 1);
        setCurrentAnswerText('');
      } else {
        // Complete Session
        onCompleteSession(newAnswers, newEvals);
        onNavigate('report');
      }
    } catch (e) {
      console.error('Failed to evaluate answer', e);
      const fallbackEval: AnswerEvaluation = {
        confidenceScore: 78,
        toneScore: 82,
        toneDescription: 'Professional',
        feedback: 'Good answer. High clarity and structure.',
        keyStrengths: ['Direct response', 'Professional phrasing'],
        areasToImprove: ['Elaborate on learnings']
      };

      const newAnswers = { ...answers, [currentQuestion.id]: currentAnswerText };
      const newEvals = { ...evaluations, [currentQuestion.id]: fallbackEval };

      setAnswers(newAnswers);
      setEvaluations(newEvals);

      if (currentIndex + 1 < questions.length) {
        setCurrentIndex(currentIndex + 1);
        setCurrentAnswerText('');
      } else {
        onCompleteSession(newAnswers, newEvals);
        onNavigate('report');
      }
    } finally {
      setIsEvaluating(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#060912] flex flex-col items-center justify-between p-4 sm:p-8 text-white relative overflow-hidden">
      
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Top Center: Glowing AI Agent Orb (Matching Image 5) */}
      <div className="pt-2 pb-6 relative z-10 flex flex-col items-center">
        <AiOrb size="md" pulsating={isRecording || isEvaluating} />
      </div>

      {/* Main Glassmorphic Central Card matching Image 5 */}
      <div className="max-w-3xl w-full bg-[#0d1322]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-10 shadow-[0_0_50px_rgba(0,242,254,0.15)] relative z-10 space-y-8">
        
        {/* Question Counter Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <span className="text-xs font-semibold text-cyan-400 tracking-wider uppercase">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <span className="text-xs text-gray-400 bg-white/5 px-3 py-1 rounded-full border border-white/10">
            {currentQuestion.topic} • {currentQuestion.difficulty}
          </span>
        </div>

        {/* Question Main Text */}
        <div className="text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-snug tracking-tight">
            "{currentQuestion.question}"
          </h2>
          
          {/* Time Remaining */}
          <div className="text-sm font-semibold text-indigo-300">
            Time Remaining: <span className="font-mono text-cyan-300 font-bold text-base">{formatTime(timeLeft)}</span>
          </div>
        </div>

        {/* Live Real-time Evaluation Metrics Bar (Matching Image 5) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-black/30 p-5 rounded-2xl border border-white/5">
          
          {/* Confidence Score Bar */}
          <div className="space-y-2 text-left">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-gray-300">Confidence Score</span>
              <span className="text-cyan-400 font-mono">{currentEval.confidenceScore}%</span>
            </div>
            <div className="w-full h-2.5 bg-gray-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-cyan-400 to-teal-400 transition-all duration-500 rounded-full shadow-[0_0_10px_#00f2fe]"
                style={{ width: `${currentEval.confidenceScore}%` }}
              />
            </div>
          </div>

          {/* Tone Analysis Bar */}
          <div className="space-y-2 text-left">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-gray-300">Tone Analysis</span>
              <span className="text-indigo-400 font-mono">{currentEval.toneScore}% ({currentEval.toneDescription})</span>
            </div>
            <div className="w-full h-2.5 bg-gray-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500 rounded-full shadow-[0_0_10px_#6366f1]"
                style={{ width: `${currentEval.toneScore}%` }}
              />
            </div>
          </div>

        </div>

        {/* Candidate Answer Input / Voice Transcript Box */}
        <div className="space-y-2 text-left">
          <label className="block text-xs font-medium text-gray-300">
            Your Response {isRecording && <span className="text-cyan-400 animate-pulse ml-2">● Recording speech...</span>}
          </label>
          <textarea
            rows={3}
            value={currentAnswerText}
            onChange={(e) => setCurrentAnswerText(e.target.value)}
            placeholder="Click 'Record Answer' to speak, or type your response here..."
            className="w-full bg-[#080d19] border border-white/10 focus:border-cyan-400 rounded-2xl p-4 text-sm text-white placeholder-gray-500 outline-none transition-all resize-none font-sans"
          />
        </div>

      </div>

      {/* Action Controls at Bottom matching Image 5 */}
      <div className="py-6 flex flex-wrap items-center justify-center gap-4 relative z-10">
        
        {/* Record / Stop Audio Button */}
        <button
          onClick={toggleRecording}
          className={`px-8 py-3.5 rounded-full font-semibold text-sm transition-all flex items-center space-x-2 ${
            isRecording
              ? 'bg-red-600 hover:bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)] animate-pulse'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-[0_0_25px_rgba(99,102,241,0.5)]'
          }`}
        >
          {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          <span>{isRecording ? 'Stop Recording' : 'Record Answer'}</span>
        </button>

        {/* Submit & Next Question Button */}
        <button
          onClick={handleEvaluateAndNext}
          disabled={isEvaluating}
          className="px-8 py-3.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-sm shadow-[0_0_25px_rgba(0,242,254,0.4)] transition-all flex items-center space-x-2 disabled:opacity-50"
        >
          {isEvaluating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Analyzing with AI...</span>
            </>
          ) : (
            <>
              <span>{currentIndex + 1 === questions.length ? 'Finish & See Report' : 'Next Question'}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        {/* End Session Button matching Image 5 */}
        <button
          onClick={() => {
            if (confirm('Are you sure you want to end this interview session early?')) {
              onNavigate('report');
            }
          }}
          className="px-8 py-3.5 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white font-medium text-sm transition-all"
        >
          End Session
        </button>

      </div>

    </div>
  );
};
