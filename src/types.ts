export type ViewMode = 
  | 'landing' 
  | 'setup_modal' 
  | 'dashboard' 
  | 'cohort_candidates'
  | 'candidate_select'
  | 'curriculum'
  | 'topic_setup' 
  | 'interview' 
  | 'report' 
  | 'practice_history' 
  | 'resources' 
  | 'settings';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type Topic = 'General' | 'Technical' | 'Behavioral' | 'Case Study' | 'System Design';

export interface UserProfile {
  name: string;
  email: string;
  readinessScore: number;
  completedSessions: number;
  avatarUrl: string;
}

export interface InterviewSetupForm {
  firstName: string;
  email: string;
  message: string;
  role: string;
  level: string;
  difficulty: Difficulty;
  topic: Topic;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  topic: string;
  difficulty: string;
  timeLimitSeconds: number;
  expectedKeyPoints?: string[];
}

export interface AnswerEvaluation {
  confidenceScore: number;
  toneScore: number;
  toneDescription: string;
  feedback: string;
  keyStrengths: string[];
  areasToImprove: string[];
}

export type AdaptationType = 
  | 'simplified_basics' 
  | 'short_clarification' 
  | 'probe_missing' 
  | 'increased_difficulty' 
  | 'topic_pivot';

export interface TurnEvaluation {
  turnNumber: number;
  questionAsked: string;
  candidateAnswer: string;
  correctnessScore: number;
  depthScore: number;
  reasoningScore: number;
  overallTurnScore: number;
  strengths: string[];
  missingConcepts: string[];
  adaptationType: AdaptationType;
  reasonForFollowUp: string;
}

export interface FeedbackReport {
  overallScore: number;
  readinessLevel: string;
  interviewSummary: string;
  scores: {
    communicationClarity: number;
    technicalKnowledge: number;
    problemSolving: number;
    culturalFit: number;
  };
  statusLabels: {
    communicationClarity: string;
    technicalKnowledge: string;
    problemSolving: string;
    culturalFit: string;
  };
  summaries: {
    communicationClarity: string;
    technicalKnowledge: string;
    problemSolving: string;
    culturalFit: string;
  };
  strengths: string[];
  weaknesses: string[];
  topicsToRevise: string[];
  recommendations: string[];
  candidateName?: string;
  candidateRole?: string;
  candidateId?: string;
  gaps?: string[];
  nextSteps?: string[];
  turns?: TurnEvaluation[];
}

export interface InterviewSession {
  id: string;
  role: string;
  topic: Topic;
  difficulty: Difficulty;
  date: string;
  questions: InterviewQuestion[];
  userAnswers: Record<string, string>;
  evaluations: Record<string, AnswerEvaluation>;
  report?: FeedbackReport;
  candidateName?: string;
  candidateRole?: string;
  candidateId?: string;
  turns?: TurnEvaluation[];
}
