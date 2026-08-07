import { UserProfile, InterviewSession, InterviewQuestion } from '../types';
import { CANDIDATE_PROFILES } from './cohortData';
import { generateClientDynamicReport } from '../utils/reportGenerator';

export const initialUserProfile: UserProfile = {
  name: 'Juron S',
  email: 'juron.s@aicohort.dev',
  readinessScore: 88,
  completedSessions: 8,
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
};

export const sampleQuestions: InterviewQuestion[] = [
  {
    id: 'q1',
    question: 'Explain how chunking strategies impact retrieval precision and recall in RAG pipelines.',
    topic: 'Technical',
    difficulty: 'Medium',
    timeLimitSeconds: 300,
    expectedKeyPoints: ['Semantic chunking vs fixed-size chunking', 'Overlap percentage', 'Context window preservation']
  },
  {
    id: 'q2',
    question: 'How do vector database indexing algorithms (like HNSW or IVF) trade off speed for accuracy?',
    topic: 'Technical',
    difficulty: 'Hard',
    timeLimitSeconds: 240,
    expectedKeyPoints: ['Graph-based HNSW indexing', 'Inverted File Indexing', 'Distance metrics (Cosine vs L2)']
  },
  {
    id: 'q3',
    question: 'Walk through your design for a multi-agent orchestration workflow using Model Context Protocol (MCP).',
    topic: 'System Design',
    difficulty: 'Hard',
    timeLimitSeconds: 360,
    expectedKeyPoints: ['Tool schemas', 'Server-client JSON-RPC interfaces', 'Error handling and fallback routing']
  },
  {
    id: 'q4',
    question: 'How do you monitor and benchmark LLM latency, token usage, and cost in Kubernetes production deployments?',
    topic: 'Production',
    difficulty: 'Hard',
    timeLimitSeconds: 300,
    expectedKeyPoints: ['Prometheus metrics exporter', 'vLLM/Ollama throughput', 'Rate limiting and caching']
  }
];

export const sampleSessionsHistory: InterviewSession[] = CANDIDATE_PROFILES.map((cand, idx) => {
  const isSarah = cand.member.id === 'CAND-001';
  const isAlex = cand.member.id === 'CAND-002';
  const isEmily = cand.member.id === 'CAND-003';

  const userAnswers = isSarah ? {
    q1: "I used semantic chunking based on document headers, with a 200-token overlap to ensure continuity across boundaries. For embeddings, we deployed text-embedding-004 on Vertex AI.",
    q2: "For vector database indexing, we chose HNSW graph indexing for sub-50ms search latency over 1M document embeddings.",
    q3: "We implemented tool schema validation and JSON-RPC endpoints under Model Context Protocol to orchestrate multi-agent tasks.",
    q4: "In production Kubernetes, we configured Prometheus metrics exporters to monitor token throughput and GPU utilization."
  } : isAlex ? {
    q1: "Used fixed size chunking with cosine similarity search for vector retrieval.",
    q2: "Deployed HNSW index with IVFFlat fallback for fast similarity search."
  } : isEmily ? {
    q3: "Designed a multi-agent router with fallback logic for invalid JSON schema tool calls.",
    q4: "Deployed vLLM on Kubernetes with horizontal pod autoscalers based on latency metrics."
  } : {
    q1: `Implemented ${cand.member.jobRole} workflows across cohort modules.`,
    q2: `Configured vector database search and embedding pipelines.`
  };

  const sessionItems = Object.entries(userAnswers).map(([key, ans]) => ({
    question: sampleQuestions.find(q => q.id === key)?.question || 'Technical Assessment Question',
    answer: ans
  }));

  return {
    id: `session-${cand.member.id}`,
    candidateName: cand.member.name,
    candidateRole: cand.member.jobRole,
    candidateId: cand.member.id,
    role: cand.member.jobRole,
    topic: 'Technical',
    difficulty: 'Medium',
    date: idx === 0 ? '2 hours ago' : `${idx + 1} days ago`,
    questions: sampleQuestions,
    userAnswers,
    evaluations: {},
    report: generateClientDynamicReport(sessionItems, cand, 'Technical', 'Medium')
  };
});

export const learningResources = [
  {
    id: 'r1',
    title: '31-Day AI Cohort: RAG & Vector Search Deep Dive',
    category: 'Cohort Guide',
    duration: '15 min read',
    description: 'Master chunking strategies, dense embedding models, HNSW indexing, and hybrid retrieval architectures.',
    url: '#'
  },
  {
    id: 'r2',
    title: 'Multi-Agent Orchestration & Model Context Protocol (MCP)',
    category: 'Video Workshop',
    duration: '30 mins',
    description: 'Learn to build modular AI agents with tool schemas, JSON-RPC communication, and dynamic fallback routing.',
    url: '#'
  },
  {
    id: 'r3',
    title: 'Deploying LLMs & Vector DBs on Kubernetes & Docker',
    category: 'Hands-on Lab',
    duration: '20 mins',
    description: 'Production setup guidelines for containerizing local LLMs, configuring GPU drivers, and monitoring latency.',
    url: '#'
  }
];

