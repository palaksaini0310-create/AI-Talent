import { GoogleGenAI, Type } from "@google/genai";
import { COHORT_CURRICULUM, CANDIDATE_PROFILES, CandidateProfile } from "../src/data/cohortData";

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

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface FeedbackReportPayload {
  overallScore: number;
  readinessLevel: string;
  interviewSummary: string;
  summary: string;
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
  gaps: string[];
  topicsToRevise: string[];
  recommendations: string[];
  next: string[];
  turns: TurnEvaluation[];
  candidateName?: string;
  candidateRole?: string;
  candidateId?: string;
}

export interface InterviewSessionState {
  sessionId: string;
  candidate: CandidateProfile;
  history: Message[];
  questionsAskedCount: number;
  coveredDays: number[];
  turns: TurnEvaluation[];
  isDone: boolean;
  feedback?: FeedbackReportPayload;
}

// In-memory sessions store
const sessionsStore = new Map<string, InterviewSessionState>();

export function getSession(sessionId: string): InterviewSessionState | undefined {
  return sessionsStore.get(sessionId);
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function callGeminiApi(ai: GoogleGenAI, options: { contents: any; config?: any }) {
  try {
    return await ai.models.generateContent({
      model: "gemini-3.6-flash",
      ...options,
    });
  } catch (_err) {
    try {
      return await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        ...options,
      });
    } catch (_fallbackErr) {
      return null;
    }
  }
}

/**
 * Main handler for POST /api/interview
 */
export async function processInterviewRequest(body: any): Promise<any> {
  const { sessionId, candidate, message } = body;

  if (!sessionId) {
    throw new Error("Missing sessionId in request body");
  }

  let session = sessionsStore.get(sessionId);

  // Case 1: Start Interview (candidate provided or new session)
  if (candidate || !session) {
    const selectedCandidate: CandidateProfile = candidate || CANDIDATE_PROFILES[0];
    
    session = {
      sessionId,
      candidate: selectedCandidate,
      history: [],
      questionsAskedCount: 0,
      coveredDays: [],
      turns: [],
      isDone: false
    };

    sessionsStore.set(sessionId, session);

    // Generate initial welcome and opening question
    const initialReply = await generateInitialQuestion(session);
    session.history.push({ role: 'assistant', content: initialReply.text });
    session.questionsAskedCount = 1;
    if (initialReply.day && !session.coveredDays.includes(initialReply.day)) {
      session.coveredDays.push(initialReply.day);
    }

    return {
      reply: initialReply.text,
      done: false,
      turns: session.turns,
      questionsAskedCount: session.questionsAskedCount
    };
  }

  // Case 2: Continuation turn
  if (session.isDone) {
    return {
      reply: "The interview session has already been completed.",
      done: true,
      feedback: session.feedback,
      turns: session.turns
    };
  }

  if (!message || !message.trim()) {
    return {
      reply: "Please provide an answer to continue the interview.",
      done: false,
      turns: session.turns
    };
  }

  const candidateAnswer = message.trim();
  session.history.push({ role: 'user', content: candidateAnswer });

  // Get the last assistant message (the question being answered)
  const assistantMsgs = session.history.filter(m => m.role === 'assistant');
  const lastQuestionAsked = assistantMsgs[assistantMsgs.length - 1]?.content || "Technical Question";

  // Evaluate candidate's answer and generate next adaptive question
  const turnResult = await evaluateAndAdaptNextTurn(session, lastQuestionAsked, candidateAnswer);

  // Store turn evaluation
  session.turns.push(turnResult.turnEvaluation);

  // Check if we should conclude the interview (e.g., after 5-8 questions or explicit completion)
  const isMaxTurnsReached = session.questionsAskedCount >= 6; // 6 high-quality adaptive turns

  if (isMaxTurnsReached) {
    session.isDone = true;
    const feedback = await generateFinalFeedback(session);
    session.feedback = feedback;

    const closingReply = `Thank you ${session.candidate.member.name}! We've completed our adaptive technical evaluation across ${session.turns.length} interactive turns. I have synthesized your final performance assessment report below.`;
    session.history.push({ role: 'assistant', content: closingReply });

    return {
      reply: closingReply,
      done: true,
      feedback,
      turns: session.turns,
      lastTurnEvaluation: turnResult.turnEvaluation
    };
  }

  // Append next question to history
  session.history.push({ role: 'assistant', content: turnResult.nextQuestionText });
  session.questionsAskedCount += 1;
  if (turnResult.day && !session.coveredDays.includes(turnResult.day)) {
    session.coveredDays.push(turnResult.day);
  }

  return {
    reply: turnResult.nextQuestionText,
    done: false,
    turns: session.turns,
    lastTurnEvaluation: turnResult.turnEvaluation,
    questionsAskedCount: session.questionsAskedCount
  };
}

async function generateInitialQuestion(session: InterviewSessionState): Promise<{ text: string; day?: number }> {
  const ai = getGeminiClient();
  const c = session.candidate;

  const candidateSummary = `
Candidate Name: ${c.member.name}
Role: ${c.member.jobRole}
Experience: ${c.member.yearsExperience} years (${c.member.education})
Curriculum Missions Passed: ${c.signals.missionsCompleted}/31
`;

  if (ai) {
    try {
      const prompt = `You are an expert technical AI interviewer conducting a live, adaptive technical interview.
Candidate Context:
${candidateSummary}

Curriculum Context:
${JSON.stringify(COHORT_CURRICULUM.modules)}

Instructions:
1. Warmly welcome ${c.member.name} in 1 brief sentence referencing their role as ${c.member.jobRole}.
2. Ask Question 1: A clear, natural, focused technical question based on core AI engineering concepts (e.g., vector embeddings, document chunking, or RAG architecture).
3. Do NOT make the question too long or multi-part. Focus on exactly ONE thing.
4. Return JSON:
   - "text": string (greeting + Question 1)
   - "day": number (curriculum day number, e.g. 7)
`;

      const response = await callGeminiApi(ai, {
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              day: { type: Type.NUMBER }
            },
            required: ["text", "day"]
          }
        }
      });

      if (response && response.text) {
        const parsed = JSON.parse(response.text);
        if (parsed.text) {
          return { text: parsed.text, day: parsed.day || 7 };
        }
      }
    } catch (e: any) {
      console.warn("Gemini Initial Question warning:", e?.message || e);
    }
  }

  const initialDay = c.missions[0]?.day || 7;
  return {
    text: `Hello ${c.member.name}! Welcome to your AI Technical Interview. As a ${c.member.jobRole}, let's begin with your hands-on AI architecture experience.\n\nQuestion 1: How did you handle document chunking and token overlap when designing your knowledge retrieval pipeline?`,
    day: initialDay
  };
}

/**
 * Core Adaptive Logic: Evaluates candidate's previous answer and decides next question
 */
async function evaluateAndAdaptNextTurn(
  session: InterviewSessionState,
  lastQuestion: string,
  candidateAnswer: string
): Promise<{
  turnEvaluation: TurnEvaluation;
  nextQuestionText: string;
  day: number;
}> {
  const ai = getGeminiClient();
  const c = session.candidate;
  const turnNum = session.turns.length + 1;

  if (ai) {
    try {
      const transcript = session.history.map(m => `${m.role.toUpperCase()}: ${m.content}`).join("\n");

      const prompt = `You are an expert adaptive AI technical interviewer.

Candidate: ${c.member.name} (${c.member.jobRole}, ${c.member.yearsExperience} yrs exp)
Current Turn Number: ${turnNum}

Previous Question Asked:
"${lastQuestion}"

Candidate's Answer:
"${candidateAnswer}"

Full Conversation History:
${transcript}

TASK & ADAPTATION RULES:
1. Evaluate the candidate's answer for correctness, depth, reasoning, relevance, and evidence.
2. Determine the Adaptation Strategy based on the candidate's answer:
   - "simplified_basics": Choose if candidate said "I don't know", "not sure", "haven't used this", "pass", or showed total confusion. Formulate a simpler, fundamental question testing core basics.
   - "short_clarification": Choose if candidate gave a brief, vague, or incomplete answer (< 20 words or lacking specific detail). Ask a short clarification on what they mentioned.
   - "probe_missing": Choose if candidate gave a partially correct answer but missed a key concept (e.g. mentioned chunking but missed overlap, or mentioned vector search without index choice). Ask directly about that missing concept.
   - "increased_difficulty": Choose if candidate gave a thorough, highly technical answer. Increase difficulty to probe advanced edge cases, scale constraints, GPU/latency trade-offs, or production failure modes.
   - "topic_pivot": Choose if candidate answered thoroughly and it is natural to transition to the next AI curriculum topic (e.g., from RAG to Agentic Tool Calling or Model Context Protocol).

3. State the exact reason why the follow-up question was chosen in "reasonForFollowUp".
4. Formulate the "nextQuestionText":
   - MUST be short, natural, conversational, and focused on ONE thing at a time.
   - MUST build directly on what the candidate just said.

Return JSON strictly matching schema:
{
  "correctnessScore": number (0-100),
  "depthScore": number (0-100),
  "reasoningScore": number (0-100),
  "overallTurnScore": number (0-100),
  "strengths": ["string"],
  "missingConcepts": ["string"],
  "adaptationType": "simplified_basics" | "short_clarification" | "probe_missing" | "increased_difficulty" | "topic_pivot",
  "reasonForFollowUp": "string",
  "nextQuestionText": "string",
  "day": number (curriculum day number)
}
`;

      const response = await callGeminiApi(ai, {
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              correctnessScore: { type: Type.NUMBER },
              depthScore: { type: Type.NUMBER },
              reasoningScore: { type: Type.NUMBER },
              overallTurnScore: { type: Type.NUMBER },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
              adaptationType: { type: Type.STRING },
              reasonForFollowUp: { type: Type.STRING },
              nextQuestionText: { type: Type.STRING },
              day: { type: Type.NUMBER }
            },
            required: [
              "correctnessScore",
              "depthScore",
              "reasoningScore",
              "overallTurnScore",
              "strengths",
              "missingConcepts",
              "adaptationType",
              "reasonForFollowUp",
              "nextQuestionText",
              "day"
            ]
          }
        }
      });

      if (response && response.text) {
        const parsed = JSON.parse(response.text);
        if (parsed.nextQuestionText && parsed.reasonForFollowUp) {
          const validAdaptation: AdaptationType = (
            ['simplified_basics', 'short_clarification', 'probe_missing', 'increased_difficulty', 'topic_pivot'].includes(parsed.adaptationType)
              ? parsed.adaptationType
              : 'probe_missing'
          ) as AdaptationType;

          const turnEval: TurnEvaluation = {
            turnNumber: turnNum,
            questionAsked: lastQuestion,
            candidateAnswer,
            correctnessScore: Math.min(100, Math.max(0, parsed.correctnessScore || 70)),
            depthScore: Math.min(100, Math.max(0, parsed.depthScore || 70)),
            reasoningScore: Math.min(100, Math.max(0, parsed.reasoningScore || 70)),
            overallTurnScore: Math.min(100, Math.max(0, parsed.overallTurnScore || 70)),
            strengths: parsed.strengths || ["Engaged with technical topic"],
            missingConcepts: parsed.missingConcepts || [],
            adaptationType: validAdaptation,
            reasonForFollowUp: parsed.reasonForFollowUp
          };

          return {
            turnEvaluation: turnEval,
            nextQuestionText: parsed.nextQuestionText,
            day: parsed.day || 10
          };
        }
      }
    } catch (e: any) {
      console.warn("Gemini Turn Evaluation warning (falling back to adaptive engine):", e?.message || e);
    }
  }

  // Fallback Rule-Based Adaptive Engine if Gemini is unreachable or errored
  return analyzeAnswerAndGenerateAdaptiveFallback(turnNum, lastQuestion, candidateAnswer, session);
}

/**
 * Intelligent Rule-Based Adaptive Engine Fallback
 */
function analyzeAnswerAndGenerateAdaptiveFallback(
  turnNum: number,
  lastQuestion: string,
  answer: string,
  session: InterviewSessionState
): { turnEvaluation: TurnEvaluation; nextQuestionText: string; day: number } {
  const ansLower = answer.toLowerCase().trim();
  const c = session.candidate;

  // 1. Check for "I don't know" or ignorance/confusion
  const ignorancePatterns = /\b(don'?t know|no idea|not sure|never used|pass|haven'?t used|what is that|no experience|unfamiliar|clueless)\b/i;
  const isIgnorant = ignorancePatterns.test(ansLower) || ansLower.length < 6;

  // 2. Check for brief / weak answer
  const words = ansLower.split(/\s+/).filter(Boolean);
  const isBrief = !isIgnorant && words.length < 15;

  // 3. Detect technical depth & keywords
  const techKeywords = [
    "vector", "embedding", "chunk", "overlap", "hnsw", "cosine", "rag", "retriev",
    "rerank", "bm25", "agent", "mcp", "schema", "json", "prompt", "k8s", "docker",
    "latency", "gpu", "scale", "vertex", "gemini", "index"
  ];
  const matchedTech = techKeywords.filter(k => ansLower.includes(k));
  const isStrong = !isIgnorant && words.length >= 35 && matchedTech.length >= 3;

  let adaptationType: AdaptationType = 'probe_missing';
  let correctnessScore = 70;
  let depthScore = 65;
  let reasoningScore = 70;
  let overallTurnScore = 68;
  let strengths: string[] = [];
  let missingConcepts: string[] = [];
  let reasonForFollowUp = "";
  let nextQuestionText = "";
  let day = 10;

  if (isIgnorant) {
    adaptationType = 'simplified_basics';
    correctnessScore = 30;
    depthScore = 20;
    reasoningScore = 30;
    overallTurnScore = 28;
    strengths = ["Honest acknowledgment of experience limit"];
    missingConcepts = ["Core conceptual familiarity with the topic"];
    reasonForFollowUp = `Candidate expressed uncertainty ('${answer.slice(0, 30)}...'), so the interviewer pivoted to a simplified fundamental question to test core concepts.`;
    
    // Choose simplified question based on turn
    if (turnNum === 1) {
      nextQuestionText = `No problem! Let's step back to the basics: In simple terms, what is the main purpose of vector embeddings when working with AI models?`;
      day = 7;
    } else if (turnNum === 2) {
      nextQuestionText = `That's alright! Let's keep it simple: When searching through documents, what is the difference between keyword search and semantic search?`;
      day = 8;
    } else {
      nextQuestionText = `No worries at all. Let's look at basic prompt design: What is one technique you use to guide an LLM to give reliable, structured answers?`;
      day = 10;
    }
  } else if (isBrief) {
    adaptationType = 'short_clarification';
    correctnessScore = 60;
    depthScore = 45;
    reasoningScore = 55;
    overallTurnScore = 53;
    strengths = ["Direct answer attempt"];
    missingConcepts = ["Technical detail depth", "Implementation specifics"];
    reasonForFollowUp = `Candidate gave a brief response (${words.length} words). Asked a focused clarification question to probe specific implementation details.`;

    const topicMentioned = matchedTech[0] || "that approach";
    nextQuestionText = `You mentioned ${topicMentioned}. Could you elaborate on one specific challenge you faced when implementing that in practice?`;
    day = 10;
  } else if (isStrong) {
    adaptationType = 'increased_difficulty';
    correctnessScore = 92;
    depthScore = 88;
    reasoningScore = 90;
    overallTurnScore = 90;
    strengths = [
      `Strong technical terminology (${matchedTech.slice(0, 3).join(", ")})`,
      "Clear architectural reasoning"
    ];
    missingConcepts = ["Advanced production scale edge cases"];
    reasonForFollowUp = `Candidate provided a detailed, technically solid answer. Increased difficulty to evaluate production edge cases, GPU resource limits, or latency trade-offs.`;

    if (turnNum <= 2) {
      nextQuestionText = `Excellent explanation. Given that strong foundation, how would you scale this pipeline to handle 100,000 queries per minute while keeping p99 latency under 50ms?`;
      day = 8;
    } else if (turnNum <= 4) {
      nextQuestionText = `Very articulate. When deploying autonomous agents with external tool calling, how do you enforce strict security sandboxing and JSON schema validation?`;
      day = 12;
    } else {
      nextQuestionText = `Impressive depth. In production Kubernetes clusters, how do you handle GPU memory allocation and fallback routing when a primary LLM endpoint experiences rate limits?`;
      day = 31;
    }
  } else {
    // Partially correct / missing key concepts
    adaptationType = 'probe_missing';
    correctnessScore = 75;
    depthScore = 70;
    reasoningScore = 72;
    overallTurnScore = 72;
    strengths = [
      `Addressed core concept (${matchedTech[0] || "general architecture"})`,
      "Understands basic workflow"
    ];
    missingConcepts = ["Quantitative performance metrics", "Error handling boundaries"];
    reasonForFollowUp = `Candidate explained basic concepts but omitted trade-off analyses and error handling. Probed missing concepts explicitly.`;

    if (ansLower.includes("chunk")) {
      nextQuestionText = `You covered chunking nicely. How did you choose your token overlap size, and what happens when key context is split right across a boundary?`;
      day = 7;
    } else if (ansLower.includes("vector") || ansLower.includes("index")) {
      nextQuestionText = `Got it. When picking a vector index, why did you select your specific index type (like HNSW vs IVF), and how did it affect memory vs search accuracy?`;
      day = 8;
    } else if (ansLower.includes("agent") || ansLower.includes("tool")) {
      nextQuestionText = `Good summary. How do you prevent infinite execution loops when an agent repeatedly receives malformed or unexpected tool responses?`;
      day = 16;
    } else {
      nextQuestionText = `Thank you. What specific metrics or benchmarking tools did you use to evaluate retrieval accuracy and response latency in your system?`;
      day = 10;
    }
  }

  const turnEval: TurnEvaluation = {
    turnNumber: turnNum,
    questionAsked: lastQuestion,
    candidateAnswer: answer,
    correctnessScore,
    depthScore,
    reasoningScore,
    overallTurnScore,
    strengths,
    missingConcepts,
    adaptationType,
    reasonForFollowUp
  };

  return { turnEvaluation: turnEval, nextQuestionText, day };
}

/**
 * Generate Final Synthesis Feedback Report based strictly on real turns
 */
export async function generateFinalFeedback(session: InterviewSessionState): Promise<FeedbackReportPayload> {
  const ai = getGeminiClient();
  const c = session.candidate;
  const turns = session.turns;

  if (ai && turns.length > 0) {
    try {
      const prompt = `You are the lead AI Evaluator for the 31-Day Enterprise AI Cohort.
Analyze the candidate's actual turn-by-turn interview evaluation records and generate a comprehensive final report.

Candidate Profile:
- Name: ${c.member.name}
- Role: ${c.member.jobRole} (${c.member.yearsExperience} years exp)

Turn-by-Turn Actual Interview Data:
${JSON.stringify(turns, null, 2)}

CRITICAL INSTRUCTIONS:
1. Calculate overallScore and category scores strictly as the mathematical average of the candidates' turn evaluations.
2. Extract strengths and weaknesses/gaps strictly from the actual turn data provided. Do NOT invent achievements or topics not discussed in the turns.
3. Include the exact "turns" array in the output payload.

Return JSON strictly matching:
{
  "overallScore": number (0-100),
  "readinessLevel": "Production Ready" | "Interview Ready" | "Developing Depth" | "Needs Core Revision",
  "interviewSummary": string (2-3 sentences referencing actual candidate answers across turns),
  "summary": string,
  "scores": {
    "communicationClarity": number,
    "technicalKnowledge": number,
    "problemSolving": number,
    "culturalFit": number
  },
  "statusLabels": {
    "communicationClarity": "Success" | "Warning" | "Needs Focus",
    "technicalKnowledge": "Success" | "Warning" | "Needs Focus",
    "problemSolving": "Success" | "Warning" | "Needs Focus",
    "culturalFit": "Success" | "Warning" | "Needs Focus"
  },
  "summaries": {
    "communicationClarity": string,
    "technicalKnowledge": string,
    "problemSolving": string,
    "culturalFit": string
  },
  "strengths": ["string"],
  "weaknesses": ["string"],
  "gaps": ["string"],
  "topicsToRevise": ["string"],
  "recommendations": ["string"],
  "next": ["string"]
}
`;

      const response = await callGeminiApi(ai, {
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallScore: { type: Type.NUMBER },
              readinessLevel: { type: Type.STRING },
              interviewSummary: { type: Type.STRING },
              summary: { type: Type.STRING },
              scores: {
                type: Type.OBJECT,
                properties: {
                  communicationClarity: { type: Type.NUMBER },
                  technicalKnowledge: { type: Type.NUMBER },
                  problemSolving: { type: Type.NUMBER },
                  culturalFit: { type: Type.NUMBER }
                },
                required: ["communicationClarity", "technicalKnowledge", "problemSolving", "culturalFit"]
              },
              statusLabels: {
                type: Type.OBJECT,
                properties: {
                  communicationClarity: { type: Type.STRING },
                  technicalKnowledge: { type: Type.STRING },
                  problemSolving: { type: Type.STRING },
                  culturalFit: { type: Type.STRING }
                },
                required: ["communicationClarity", "technicalKnowledge", "problemSolving", "culturalFit"]
              },
              summaries: {
                type: Type.OBJECT,
                properties: {
                  communicationClarity: { type: Type.STRING },
                  technicalKnowledge: { type: Type.STRING },
                  problemSolving: { type: Type.STRING },
                  culturalFit: { type: Type.STRING }
                },
                required: ["communicationClarity", "technicalKnowledge", "problemSolving", "culturalFit"]
              },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
              topicsToRevise: { type: Type.ARRAY, items: { type: Type.STRING } },
              recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
              next: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: [
              "overallScore",
              "readinessLevel",
              "interviewSummary",
              "summary",
              "scores",
              "statusLabels",
              "summaries",
              "strengths",
              "weaknesses",
              "gaps",
              "topicsToRevise",
              "recommendations",
              "next"
            ]
          }
        }
      });

      if (response && response.text) {
        const parsed = JSON.parse(response.text);
        if (parsed.overallScore !== undefined) {
          return {
            ...parsed,
            candidateName: c.member.name,
            candidateRole: c.member.jobRole,
            candidateId: c.member.id,
            turns
          };
        }
      }
    } catch (e: any) {
      console.warn("Gemini Report Generation warning (falling back to turn aggregator):", e?.message || e);
    }
  }

  // Deterministic Turn Aggregator Report
  const totalTurns = turns.length || 1;
  const avgOverall = Math.round(turns.reduce((acc, t) => acc + t.overallTurnScore, 0) / totalTurns);
  const avgTech = Math.round(turns.reduce((acc, t) => acc + t.correctnessScore, 0) / totalTurns);
  const avgDepth = Math.round(turns.reduce((acc, t) => acc + t.depthScore, 0) / totalTurns);
  const avgReasoning = Math.round(turns.reduce((acc, t) => acc + t.reasoningScore, 0) / totalTurns);
  const avgCultural = Math.min(95, Math.max(60, Math.round((avgDepth + avgReasoning) / 2)));

  let readinessLevel = "Needs Core Revision";
  if (avgOverall >= 85) readinessLevel = "Production Ready";
  else if (avgOverall >= 75) readinessLevel = "Interview Ready";
  else if (avgOverall >= 60) readinessLevel = "Developing Depth";

  const allStrengths = Array.from(new Set(turns.flatMap(t => t.strengths))).filter(Boolean);
  const allGaps = Array.from(new Set(turns.flatMap(t => t.missingConcepts))).filter(Boolean);

  const getLabel = (s: number) => s >= 80 ? "Success" : s >= 65 ? "Warning" : "Needs Focus";

  const statusLabels = {
    communicationClarity: getLabel(avgDepth),
    technicalKnowledge: getLabel(avgTech),
    problemSolving: getLabel(avgReasoning),
    culturalFit: getLabel(avgCultural)
  };

  const summaries = {
    communicationClarity: `${c.member.name} communicated with an average response depth score of ${avgDepth}% across ${totalTurns} adaptive turns.`,
    technicalKnowledge: `Technical correctness was evaluated at ${avgTech}% based on direct candidate answers in the interview.`,
    problemSolving: `Problem solving and architectural reasoning achieved ${avgReasoning}% based on evidence from answer explanations.`,
    culturalFit: `Professional engagement and collaborative communication tone scored ${avgCultural}%.`
  };

  const recommendations = allGaps.length > 0 
    ? allGaps.map(g => `Practice and review concepts related to: ${g}`)
    : ["Continue practicing live system design discussions and trade-off analyses."];

  const topicsToRevise = allGaps.slice(0, 4);

  const summaryText = `${c.member.name} (${c.member.jobRole}) completed a ${totalTurns}-turn adaptive technical interview. Overall score was ${avgOverall}% (${readinessLevel}). Performance reflected key strengths in ${allStrengths.slice(0, 2).join(" and ") || "technical communication"}.`;

  return {
    overallScore: avgOverall,
    readinessLevel,
    interviewSummary: summaryText,
    summary: summaryText,
    scores: {
      communicationClarity: avgDepth,
      technicalKnowledge: avgTech,
      problemSolving: avgReasoning,
      culturalFit: avgCultural
    },
    statusLabels,
    summaries,
    strengths: allStrengths.length > 0 ? allStrengths : ["Active technical participation"],
    weaknesses: allGaps.length > 0 ? allGaps : ["Further practice on complex trade-offs"],
    gaps: allGaps,
    topicsToRevise,
    recommendations,
    next: recommendations,
    turns,
    candidateName: c.member.name,
    candidateRole: c.member.jobRole,
    candidateId: c.member.id
  };
}
