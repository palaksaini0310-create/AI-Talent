import React, { useState } from 'react';
import { ViewMode, UserProfile, InterviewSetupForm, Difficulty, Topic, InterviewQuestion, AnswerEvaluation, FeedbackReport, InterviewSession } from './types';
import { initialUserProfile, sampleSessionsHistory, sampleQuestions } from './data/mockData';
import { CANDIDATE_PROFILES, CandidateProfile } from './data/cohortData';
import { generateClientDynamicReport } from './utils/reportGenerator';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { HeroLanding } from './components/HeroLanding';
import { CandidateDashboard } from './components/CandidateDashboard';
import { TopicDifficultySetup } from './components/TopicDifficultySetup';
import { LiveInterviewScreen } from './components/LiveInterviewScreen';
import { LiveAgentInterviewScreen } from './components/LiveAgentInterviewScreen';
import { CandidateCohortView } from './components/CandidateCohortView';
import { CandidateSelectionScreen } from './components/CandidateSelectionScreen';
import { CurriculumView } from './components/CurriculumView';
import { FeedbackReportScreen } from './components/FeedbackReportScreen';
import { NavModals } from './components/NavModals';
import { ResourcesView } from './components/ResourcesView';
import { PracticeHistoryView } from './components/PracticeHistoryView';
import { SettingsView } from './components/SettingsView';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewMode>('landing');
  const [activeModal, setActiveModal] = useState<'solutions' | 'pricing' | 'about' | 'login' | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>(initialUserProfile);
  const [sessions, setSessions] = useState<InterviewSession[]>(sampleSessionsHistory);
  
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateProfile>(CANDIDATE_PROFILES[0]);

  const getSessionForCandidate = (
    candidate: CandidateProfile,
    currentSessions: InterviewSession[],
    topic: Topic = 'Technical',
    difficulty: Difficulty = 'Medium'
  ): InterviewSession => {
    const existing = currentSessions.find(
      (s) => s.candidateId === candidate.member.id || s.candidateName.toLowerCase() === candidate.member.name.toLowerCase()
    );
    if (existing) return existing;

    const report = generateClientDynamicReport([], candidate, topic, difficulty);
    return {
      id: `session-${candidate.member.id}-${Date.now()}`,
      candidateName: candidate.member.name,
      candidateRole: candidate.member.jobRole,
      candidateId: candidate.member.id,
      role: candidate.member.jobRole,
      topic,
      difficulty,
      date: 'Cohort Assessment',
      questions: sampleQuestions,
      userAnswers: {},
      evaluations: {},
      report
    };
  };

  const handleSelectCandidate = (candidate: CandidateProfile) => {
    setSelectedCandidate(candidate);
    setUserProfile((prev) => ({
      ...prev,
      name: candidate.member.name,
      email: `${candidate.member.name.toLowerCase().replace(/\s+/g, '.')}@aicohort.dev`
    }));
    setSetupForm((prev) => ({
      ...prev,
      firstName: candidate.member.name.split(' ')[0],
      role: candidate.member.jobRole
    }));

    const candSession = getSessionForCandidate(candidate, sessions, setupForm.topic, setupForm.difficulty);
    setActiveSession(candSession);
  };

  const [setupForm, setSetupForm] = useState<InterviewSetupForm>({
    firstName: 'Juron',
    email: 'sonnith@gmail.com',
    message: 'Preparing for Senior positions',
    role: 'Frontend Engineer',
    level: 'Senior',
    difficulty: 'Medium',
    topic: 'General'
  });

  const [activeQuestions, setActiveQuestions] = useState<InterviewQuestion[]>(sampleQuestions);
  const [activeSession, setActiveSession] = useState<InterviewSession>(sampleSessionsHistory[0]);

  // Handle starting practice and fetching questions from Gemini API
  const handleConfirmSetup = async (difficulty: Difficulty, topic: Topic) => {
    setSetupForm((prev) => ({ ...prev, difficulty, topic }));

    try {
      const res = await fetch('/api/interview/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: selectedCandidate.member.jobRole || setupForm.role,
          topic: topic,
          difficulty: difficulty,
          candidate: selectedCandidate,
          count: 5
        })
      });

      const data = await res.json();
      if (data.questions && data.questions.length > 0) {
        setActiveQuestions(data.questions);
      } else {
        setActiveQuestions(sampleQuestions);
      }
    } catch (e) {
      console.warn('Using fallback questions', e);
      setActiveQuestions(sampleQuestions);
    }
  };

  // Handle completing interview session and generating report
  const handleCompleteSession = async (
    userAnswers: Record<string, string>,
    evaluations: Record<string, AnswerEvaluation>
  ) => {
    const sessionDataPayload = activeQuestions.map((q) => ({
      question: q.question,
      answer: userAnswers[q.id] || '',
      evaluation: evaluations[q.id]
    }));

    let report: FeedbackReport;

    try {
      const res = await fetch('/api/interview/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionData: sessionDataPayload,
          candidate: selectedCandidate,
          topic: setupForm.topic,
          difficulty: setupForm.difficulty
        })
      });

      const reportData: FeedbackReport = await res.json();
      if (reportData && reportData.overallScore !== undefined) {
        report = reportData;
      } else {
        report = generateClientDynamicReport(
          sessionDataPayload,
          selectedCandidate,
          setupForm.topic,
          setupForm.difficulty
        );
      }
    } catch (e) {
      console.warn('Using dynamic fallback report', e);
      report = generateClientDynamicReport(
        sessionDataPayload,
        selectedCandidate,
        setupForm.topic,
        setupForm.difficulty
      );
    }

    const newSession: InterviewSession = {
      id: `session-${Date.now()}`,
      candidateName: selectedCandidate.member.name,
      candidateRole: selectedCandidate.member.jobRole,
      candidateId: selectedCandidate.member.id,
      role: selectedCandidate.member.jobRole || setupForm.role,
      topic: setupForm.topic,
      difficulty: setupForm.difficulty,
      date: 'Just now',
      questions: activeQuestions,
      userAnswers,
      evaluations,
      report
    };

    setSessions((prev) => [newSession, ...prev]);
    setActiveSession(newSession);
    setUserProfile((prev) => ({
      ...prev,
      completedSessions: prev.completedSessions + 1,
      readinessScore: Math.min(98, Math.max(70, Math.round((prev.readinessScore + report.overallScore) / 2)))
    }));
  };

  const isDashboardLayout = ['dashboard', 'cohort_candidates', 'curriculum', 'practice_history', 'resources', 'settings'].includes(currentView);

  return (
    <div className="min-h-screen bg-[#070b14] text-white flex flex-col font-sans selection:bg-cyan-500 selection:text-black">
      
      {/* Top Navbar */}
      <Navbar
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
        onOpenModal={(modal) => setActiveModal(modal)}
        selectedCandidate={selectedCandidate}
        onSelectCandidate={(candidate) => handleSelectCandidate(candidate)}
      />

      {/* Main Body */}
      <div className="flex-1 flex w-full">
        
        {/* Optional Sidebar for Dashboard Views */}
        {isDashboardLayout && (
          <div className="hidden lg:block shrink-0">
            <Sidebar
              currentView={currentView}
              onNavigate={(view) => setCurrentView(view)}
            />
          </div>
        )}

        {/* View Switcher */}
        <main className="flex-1 flex flex-col w-full">
          {currentView === 'landing' && (
            <HeroLanding
              onNavigate={(view) => setCurrentView(view)}
              onStartSetup={(formData) => setSetupForm((prev) => ({ ...prev, ...formData }))}
              showModalInitially={false}
            />
          )}

          {currentView === 'setup_modal' && (
            <HeroLanding
              onNavigate={(view) => setCurrentView(view)}
              onStartSetup={(formData) => setSetupForm((prev) => ({ ...prev, ...formData }))}
              showModalInitially={true}
            />
          )}

          {currentView === 'dashboard' && (
            <CandidateDashboard
              userProfile={userProfile}
              sessions={sessions}
              onNavigate={(view) => setCurrentView(view)}
              onSelectSession={(session) => setActiveSession(session)}
            />
          )}

          {currentView === 'cohort_candidates' && (
            <CandidateCohortView
              onNavigate={(view) => setCurrentView(view)}
              onSelectCandidateToInterview={(candidate) => {
                handleSelectCandidate(candidate);
                setCurrentView('interview');
              }}
            />
          )}

          {currentView === 'candidate_select' && (
            <CandidateSelectionScreen
              onNavigate={(view) => setCurrentView(view)}
              selectedCandidate={selectedCandidate}
              onSelectCandidate={(candidate) => handleSelectCandidate(candidate)}
            />
          )}

          {currentView === 'curriculum' && (
            <CurriculumView
              onNavigate={(view) => setCurrentView(view)}
            />
          )}

          {currentView === 'topic_setup' && (
            <TopicDifficultySetup
              onNavigate={(view) => setCurrentView(view)}
              onConfirmSetup={handleConfirmSetup}
              initialDifficulty={setupForm.difficulty}
              initialTopic={setupForm.topic}
              selectedCandidate={selectedCandidate}
              onSelectCandidate={(candidate) => handleSelectCandidate(candidate)}
            />
          )}

          {currentView === 'interview' && (
            <LiveAgentInterviewScreen
              candidate={selectedCandidate}
              onNavigate={(view) => setCurrentView(view)}
              onSelectCandidate={(candidate) => handleSelectCandidate(candidate)}
              onCompleteSessionWithFeedback={(fb) => {
                const scoreVal = fb.overallScore || 82;
                const getLabel = (s: number) => s >= 80 ? 'Success' : s >= 65 ? 'Warning' : 'Needs Focus';
                const turns = fb.turns || [];

                const report: FeedbackReport = {
                  overallScore: scoreVal,
                  readinessLevel: fb.readinessLevel || 'Interview Ready',
                  interviewSummary: fb.interviewSummary || fb.summary || `${selectedCandidate.member.name} completed the live technical evaluation.`,
                  scores: fb.scores || {
                    communicationClarity: 85,
                    technicalKnowledge: scoreVal,
                    problemSolving: scoreVal,
                    culturalFit: 85
                  },
                  statusLabels: fb.statusLabels || {
                    communicationClarity: getLabel(85),
                    technicalKnowledge: getLabel(scoreVal),
                    problemSolving: getLabel(scoreVal),
                    culturalFit: getLabel(85)
                  },
                  summaries: fb.summaries || {
                    communicationClarity: `${selectedCandidate.member.name} communicated clearly during response evaluations.`,
                    technicalKnowledge: `${selectedCandidate.member.name} addressed technical topics as ${selectedCandidate.member.jobRole}.`,
                    problemSolving: `Problem-solving capability demonstrated across live question turns.`,
                    culturalFit: `Professional tone throughout the session.`
                  },
                  strengths: fb.strengths || [],
                  weaknesses: fb.weaknesses || fb.gaps || [],
                  topicsToRevise: fb.topicsToRevise || [],
                  recommendations: fb.recommendations || fb.next || [],
                  candidateName: selectedCandidate.member.name,
                  candidateRole: selectedCandidate.member.jobRole,
                  candidateId: selectedCandidate.member.id,
                  gaps: fb.weaknesses || fb.gaps || [],
                  nextSteps: fb.recommendations || fb.next || [],
                  turns
                };

                let sessionQuestions = activeQuestions;
                let sessionAnswers: Record<string, string> = {};
                let sessionEvals: Record<string, AnswerEvaluation> = {};

                if (turns.length > 0) {
                  sessionQuestions = turns.map((t: any, i: number) => ({
                    id: `q-${i + 1}`,
                    question: t.questionAsked,
                    topic: setupForm.topic || 'Technical',
                    difficulty: setupForm.difficulty || 'Medium',
                    timeLimitSeconds: 300
                  }));
                  sessionAnswers = turns.reduce((acc: any, t: any, i: number) => {
                    acc[`q-${i + 1}`] = t.candidateAnswer;
                    return acc;
                  }, {});
                  sessionEvals = turns.reduce((acc: any, t: any, i: number) => {
                    acc[`q-${i + 1}`] = {
                      confidenceScore: t.correctnessScore,
                      toneScore: t.depthScore,
                      toneDescription: t.adaptationType || 'Adaptive Evaluation',
                      feedback: t.reasonForFollowUp,
                      keyStrengths: t.strengths || [],
                      areasToImprove: t.missingConcepts || []
                    };
                    return acc;
                  }, {});
                }

                const newSession: InterviewSession = {
                  id: `session-${Date.now()}`,
                  candidateName: selectedCandidate.member.name,
                  candidateRole: selectedCandidate.member.jobRole,
                  candidateId: selectedCandidate.member.id,
                  role: selectedCandidate.member.jobRole,
                  topic: setupForm.topic || 'Technical',
                  difficulty: setupForm.difficulty || 'Medium',
                  date: 'Just now',
                  questions: sessionQuestions,
                  userAnswers: sessionAnswers,
                  evaluations: sessionEvals,
                  report,
                  turns
                };

                setSessions((prev) => [newSession, ...prev]);
                setActiveSession(newSession);
                setUserProfile((prev) => ({
                  ...prev,
                  completedSessions: prev.completedSessions + 1,
                  readinessScore: report.overallScore
                }));
              }}
            />
          )}

          {currentView === 'report' && (
            <FeedbackReportScreen
              report={
                activeSession.report ||
                generateClientDynamicReport(
                  (activeSession.questions || []).map((q) => ({
                    question: q.question,
                    answer: activeSession.userAnswers[q.id] || '',
                    evaluation: activeSession.evaluations[q.id]
                  })),
                  selectedCandidate,
                  activeSession.topic,
                  activeSession.difficulty
                )
              }
              session={activeSession}
              onNavigate={(view) => setCurrentView(view)}
            />
          )}

          {currentView === 'resources' && (
            <ResourcesView
              onNavigate={(view) => setCurrentView(view)}
            />
          )}

          {currentView === 'practice_history' && (
            <PracticeHistoryView
              sessions={sessions}
              onNavigate={(view) => setCurrentView(view)}
              onSelectSession={(session) => setActiveSession(session)}
            />
          )}

          {currentView === 'settings' && (
            <SettingsView
              userProfile={userProfile}
              onUpdateProfile={(updated) => setUserProfile((prev) => ({ ...prev, ...updated }))}
            />
          )}
        </main>
      </div>

      {/* Nav Popups / Modals */}
      <NavModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        onLoginSuccess={(email) => setUserProfile((prev) => ({ ...prev, email }))}
        onNavigate={(view) => setCurrentView(view)}
      />

    </div>
  );
}

