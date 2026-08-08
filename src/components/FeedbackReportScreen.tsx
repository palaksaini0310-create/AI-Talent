import React, { useState } from 'react';
import { ViewMode, FeedbackReport, InterviewSession } from '../types';
import { CheckCircle2, AlertTriangle, PlayCircle, FileText, Sparkles, ChevronDown, ChevronUp, BookOpen, Target, Award } from 'lucide-react';

interface FeedbackReportScreenProps {
  report: FeedbackReport;
  session?: InterviewSession;
  onNavigate: (view: ViewMode) => void;
}

export const FeedbackReportScreen: React.FC<FeedbackReportScreenProps> = ({
  report,
  session,
  onNavigate
}) => {
  const [showDetailedBreakdown, setShowDetailedBreakdown] = useState(true);

  const getStatusBadge = (label: string) => {
    if (label === 'Success') {
      return (
        <span className="inline-flex items-center space-x-1 text-emerald-400 font-semibold text-xs bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Success</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1 text-amber-400 font-semibold text-xs bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/30">
        <AlertTriangle className="w-3.5 h-3.5" />
        <span>Warning</span>
      </span>
    );
  };

  const readinessColor = report.readinessLevel?.includes("Production") || report.readinessLevel?.includes("Ready") 
    ? "from-emerald-500/20 to-cyan-500/20 border-emerald-500/40 text-emerald-300"
    : report.readinessLevel?.includes("Developing")
    ? "from-indigo-500/20 to-blue-500/20 border-indigo-500/40 text-indigo-300"
    : "from-amber-500/20 to-orange-500/20 border-amber-500/40 text-amber-300";

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#070b14] flex flex-col justify-between p-6 sm:p-10 text-white relative overflow-hidden">
      
      {/* Background glow effects */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-blue-600/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-6xl mx-auto w-full space-y-10 relative z-10 my-auto">
        
        {/* Header */}
        <div className="text-center space-y-3">
          {(report.candidateName || session?.candidateName) && (
            <div className="inline-flex items-center space-x-2 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 rounded-full text-xs font-mono text-cyan-300 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Assessment Report for {report.candidateName || session?.candidateName}</span>
            </div>
          )}
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            {report.candidateName || session?.candidateName ? `${report.candidateName || session?.candidateName}'s Feedback Report` : 'Your Feedback Report'}
          </h1>
          <p className="text-gray-300 text-sm sm:text-base max-w-xl mx-auto">
            {report.candidateRole || session?.role ? (
              <span>Target Role: <strong className="text-cyan-300">{report.candidateRole || session?.role}</strong> • Dynamic Evaluation based on Current Interview Session</span>
            ) : (
              <span>Performance Analysis & Insights from Your AI Interview</span>
            )}
          </p>
        </div>

        {/* Central Score Ring + Readiness Level */}
        <div className="flex flex-col items-center justify-center space-y-4 my-2">
          <div className="relative flex items-center justify-center">
            <svg className="w-48 h-48 transform -rotate-90">
              {/* Outer track */}
              <circle
                cx="96"
                cy="96"
                r="78"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="12"
                fill="transparent"
              />
              {/* Score Arc */}
              <circle
                cx="96"
                cy="96"
                r="78"
                stroke="url(#report-gradient)"
                strokeWidth="12"
                strokeDasharray="490.08"
                strokeDashoffset={490.08 * (1 - report.overallScore / 100)}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
              <defs>
                <linearGradient id="report-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00f2fe" />
                  <stop offset="50%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
            </svg>

            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-5xl font-extrabold text-white tracking-tight">
                {report.overallScore}<span className="text-2xl text-gray-400 font-normal">/100</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider text-gray-400 mt-1 font-semibold">Overall Score</span>
            </div>
          </div>

          {/* Readiness Level Badge */}
          {report.readinessLevel && (
            <div className={`inline-flex items-center space-x-2 px-4 py-1.5 rounded-full border bg-gradient-to-r text-xs font-bold ${readinessColor}`}>
              <Award className="w-4 h-4" />
              <span>Readiness Level: {report.readinessLevel}</span>
            </div>
          )}
        </div>

        {/* Interview Summary Card */}
        {report.interviewSummary && (
          <div className="bg-[#0c1222] border border-cyan-500/30 rounded-2xl p-6 text-left space-y-2 shadow-[0_0_20px_rgba(6,182,212,0.1)]">
            <h3 className="text-sm font-bold text-cyan-400 flex items-center space-x-2">
              <Sparkles className="w-4 h-4" />
              <span>Interview Performance Summary</span>
            </h3>
            <p className="text-xs sm:text-sm text-gray-200 leading-relaxed font-sans">
              {report.interviewSummary}
            </p>
          </div>
        )}

        {/* Strengths & Weaknesses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          {/* Strengths */}
          <div className="bg-[#0c1222] border border-emerald-500/30 rounded-2xl p-6 space-y-3 shadow-[0_0_15px_rgba(16,185,129,0.05)]">
            <h3 className="text-sm font-bold text-emerald-400 flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Demonstrated Strengths</span>
            </h3>
            <ul className="space-y-2 text-xs text-gray-300">
              {(report.strengths && report.strengths.length > 0 ? report.strengths : ["Demonstrated baseline candidate knowledge during live session."]).map((str, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="text-emerald-400 font-bold">•</span>
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses */}
          <div className="bg-[#0c1222] border border-amber-500/30 rounded-2xl p-6 space-y-3 shadow-[0_0_15px_rgba(245,158,11,0.05)]">
            <h3 className="text-sm font-bold text-amber-400 flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Identified Weaknesses & Gaps</span>
            </h3>
            <ul className="space-y-2 text-xs text-gray-300">
              {(report.weaknesses && report.weaknesses.length > 0 ? report.weaknesses : (report.gaps || ["No major critical gaps identified."])).map((wk, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="text-amber-400 font-bold">•</span>
                  <span>{wk}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Topics to Revise & Personalized Recommendations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          {/* Topics to Revise */}
          <div className="bg-[#0c1222] border border-indigo-500/30 rounded-2xl p-6 space-y-3">
            <h3 className="text-sm font-bold text-indigo-400 flex items-center space-x-2">
              <BookOpen className="w-4 h-4" />
              <span>Topics to Revise</span>
            </h3>
            <ul className="space-y-2 text-xs text-gray-300">
              {(report.topicsToRevise && report.topicsToRevise.length > 0 ? report.topicsToRevise : ["System Architecture & Trade-off Benchmarks"]).map((topicItem, idx) => (
                <li key={idx} className="flex items-start space-x-2 bg-indigo-500/10 p-2 rounded-lg border border-indigo-500/20">
                  <Target className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                  <span className="text-indigo-200 font-medium">{topicItem}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Personalized Recommendations */}
          <div className="bg-[#0c1222] border border-blue-500/30 rounded-2xl p-6 space-y-3">
            <h3 className="text-sm font-bold text-blue-400 flex items-center space-x-2">
              <Sparkles className="w-4 h-4" />
              <span>Personalized Recommendations</span>
            </h3>
            <ul className="space-y-2 text-xs text-gray-300">
              {report.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="text-blue-400 font-bold">•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 4 Category Breakdown Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          
          {/* Card 1: Communication Clarity */}
          <div className="bg-[#0c1222] border border-emerald-500/30 rounded-2xl p-6 space-y-3 shadow-[0_0_20px_rgba(16,185,129,0.1)] hover:border-emerald-400 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-emerald-400">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span className="font-bold text-sm text-white">Communication:</span>
              </div>
            </div>
            
            <div className="text-lg font-bold text-emerald-400">
              {report.scores.communicationClarity}% {getStatusBadge(report.statusLabels.communicationClarity)}
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">
              {report.summaries.communicationClarity}
            </p>
          </div>

          {/* Card 2: Technical Knowledge */}
          <div className="bg-[#0c1222] border border-emerald-500/30 rounded-2xl p-6 space-y-3 shadow-[0_0_20px_rgba(16,185,129,0.1)] hover:border-emerald-400 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-emerald-400">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span className="font-bold text-sm text-white">Technical Knowledge:</span>
              </div>
            </div>

            <div className="text-lg font-bold text-emerald-400">
              {report.scores.technicalKnowledge}% {getStatusBadge(report.statusLabels.technicalKnowledge)}
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">
              {report.summaries.technicalKnowledge}
            </p>
          </div>

          {/* Card 3: Problem Solving */}
          <div className="bg-[#0c1222] border border-amber-500/30 rounded-2xl p-6 space-y-3 shadow-[0_0_20px_rgba(245,158,11,0.1)] hover:border-amber-400 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-amber-400">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span className="font-bold text-sm text-white">Problem Solving:</span>
              </div>
            </div>

            <div className="text-lg font-bold text-amber-400">
              {report.scores.problemSolving}% {getStatusBadge(report.statusLabels.problemSolving)}
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">
              {report.summaries.problemSolving}
            </p>
          </div>

          {/* Card 4: Cultural Fit */}
          <div className="bg-[#0c1222] border border-emerald-500/30 rounded-2xl p-6 space-y-3 shadow-[0_0_20px_rgba(16,185,129,0.1)] hover:border-emerald-400 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-emerald-400">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span className="font-bold text-sm text-white">Cultural Fit:</span>
              </div>
            </div>

            <div className="text-lg font-bold text-emerald-400">
              {report.scores.culturalFit}% {getStatusBadge(report.statusLabels.culturalFit)}
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">
              {report.summaries.culturalFit}
            </p>
          </div>

        </div>

        {/* Detailed Breakdown Toggle */}
        {showDetailedBreakdown && (
          <div className="bg-[#080d19] border border-white/10 rounded-2xl p-6 text-left space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-bold text-white">Turn-by-Turn Adaptive Question Breakdown</h3>
              </div>
              <span className="text-xs text-cyan-400 font-semibold bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
                {(report.turns || session?.turns)?.length || session?.questions.length || 0} Turns Evaluated
              </span>
            </div>
            
            {/* If turns array is present from real adaptive evaluation */}
            {((report.turns && report.turns.length > 0) || (session?.turns && session.turns.length > 0)) ? (
              <div className="space-y-4">
                {(report.turns || session?.turns || []).map((turn, idx) => {
                  const adaptBadgeMap: Record<string, { label: string; style: string }> = {
                    simplified_basics: { label: "Simplified Basics", style: "bg-amber-500/10 border-amber-500/30 text-amber-300" },
                    short_clarification: { label: "Short Clarification", style: "bg-blue-500/10 border-blue-500/30 text-blue-300" },
                    probe_missing: { label: "Probe Missing Concept", style: "bg-purple-500/10 border-purple-500/30 text-purple-300" },
                    increased_difficulty: { label: "Increased Difficulty", style: "bg-emerald-500/10 border-emerald-500/30 text-emerald-300" },
                    topic_pivot: { label: "Topic Transition", style: "bg-cyan-500/10 border-cyan-500/30 text-cyan-300" }
                  };

                  const adaptInfo = adaptBadgeMap[turn.adaptationType] || { label: "Adaptive Follow-up", style: "bg-indigo-500/10 border-indigo-500/30 text-indigo-300" };
                  const scoreColor = turn.overallTurnScore >= 80 ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" : turn.overallTurnScore >= 60 ? "text-amber-400 bg-amber-500/10 border-amber-500/30" : "text-rose-400 bg-rose-500/10 border-rose-500/30";

                  return (
                    <div key={idx} className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3 relative overflow-hidden">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-mono font-bold text-cyan-400">Turn {turn.turnNumber || idx + 1}:</span>
                          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${adaptInfo.style}`}>
                            {adaptInfo.label}
                          </span>
                        </div>
                        <div className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border ${scoreColor}`}>
                          Score: {turn.overallTurnScore}/100
                        </div>
                      </div>

                      <div>
                        <span className="text-xs text-gray-400 font-medium block mb-1">Interviewer Question Asked:</span>
                        <div className="text-sm font-bold text-white leading-relaxed">"{turn.questionAsked}"</div>
                      </div>
                      
                      <div className="p-3 rounded-xl bg-black/50 text-xs text-gray-200 font-mono border border-white/5">
                        <span className="text-cyan-400 font-sans font-semibold block mb-1">
                          {report.candidateName || session?.candidateName || 'Candidate'}'s Answer:
                        </span>
                        "{turn.candidateAnswer}"
                      </div>

                      {/* Why Follow-Up Was Asked */}
                      {turn.reasonForFollowUp && (
                        <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-indigo-200 leading-relaxed space-y-1">
                          <span className="font-semibold text-indigo-400 block flex items-center space-x-1">
                            <Sparkles className="w-3.5 h-3.5 text-indigo-400 inline mr-1" />
                            Why Next Question Was Adapted:
                          </span>
                          <span>{turn.reasonForFollowUp}</span>
                        </div>
                      )}

                      {/* Strengths & Missing Concepts breakdown */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                        {turn.strengths && turn.strengths.length > 0 && (
                          <div className="p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-500/20 text-emerald-300">
                            <span className="font-semibold block text-[11px] text-emerald-400 mb-1">Demonstrated Strengths:</span>
                            <ul className="list-disc list-inside space-y-0.5">
                              {turn.strengths.map((st, i) => (
                                <li key={i}>{st}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {turn.missingConcepts && turn.missingConcepts.length > 0 && (
                          <div className="p-2.5 rounded-lg bg-rose-950/20 border border-rose-500/20 text-rose-300">
                            <span className="font-semibold block text-[11px] text-rose-400 mb-1">Missing Concepts / Gaps:</span>
                            <ul className="list-disc list-inside space-y-0.5">
                              {turn.missingConcepts.map((mc, i) => (
                                <li key={i}>{mc}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : session ? (
              /* Fallback for legacy session without explicit turns */
              <div className="space-y-4">
                {session.questions.map((q, idx) => {
                  const answer = session.userAnswers[q.id] || session.userAnswers[`q-${idx + 1}`] || session.userAnswers[`q${idx + 1}`] || 'No answer provided.';
                  const evalData = session.evaluations[q.id] || session.evaluations[`q-${idx + 1}`];

                  return (
                    <div key={q.id || idx} className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
                      <div className="text-xs font-semibold text-cyan-400">Question {idx + 1}:</div>
                      <div className="text-sm font-bold text-white leading-relaxed">"{q.question}"</div>
                      
                      <div className="p-3 rounded-lg bg-black/40 text-xs text-gray-200 font-mono mt-2 border border-white/5">
                        <span className="text-cyan-400 font-sans font-semibold block mb-1">
                          {session.candidateName || report.candidateName || 'Candidate'}'s Response:
                        </span>
                        "{answer}"
                      </div>

                      {evalData && (
                        <div className="pt-2 text-xs text-indigo-300">
                          <span className="font-semibold">AI Evaluation:</span> {evalData.feedback}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        )}

        {/* Bottom CTA Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <button
            onClick={() => onNavigate('topic_setup')}
            className="px-8 py-4 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-base shadow-[0_0_30px_rgba(99,102,241,0.5)] transition-all flex items-center space-x-2"
          >
            <PlayCircle className="w-5 h-5" />
            <span>Start New Practice</span>
          </button>

          <button
            onClick={() => setShowDetailedBreakdown(!showDetailedBreakdown)}
            className="px-8 py-4 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-gray-200 hover:text-white font-medium text-base transition-all flex items-center space-x-2"
          >
            <FileText className="w-5 h-5" />
            <span>{showDetailedBreakdown ? 'Hide Detailed Breakdown' : 'View Detailed Breakdown'}</span>
            {showDetailedBreakdown ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

      </div>

    </div>
  );
};
