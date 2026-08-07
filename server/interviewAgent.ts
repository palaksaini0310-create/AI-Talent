import { GoogleGenAI, Type } from "@google/genai";
import { COHORT_CURRICULUM, CANDIDATE_PROFILES, CandidateProfile } from "../src/data/cohortData";

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface FeedbackReportPayload {
  overallScore: number;
  readinessLevel: string;
  interviewSummary: string;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  gaps: string[];
  topicsToRevise: string[];
  recommendations: string[];
  next: string[];
}

interface InterviewSessionState {
  sessionId: string;
  candidate: CandidateProfile;
  history: Message[];
  questionsAskedCount: number;
  coveredDays: number[];
  isDone: boolean;
  feedback?: FeedbackReportPayload;
}

// In-memory sessions store
const sessionsStore = new Map<string, InterviewSessionState>();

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
      isDone: false
    };

    sessionsStore.set(sessionId, session);

    // Generate initial greeting and Question 1
    const initialReply = await generateInitialQuestion(session);
    session.history.push({ role: 'assistant', content: initialReply.text });
    session.questionsAskedCount = 1;
    if (initialReply.day && !session.coveredDays.includes(initialReply.day)) {
      session.coveredDays.push(initialReply.day);
    }

    return {
      reply: initialReply.text,
      done: false
    };
  }

  // Case 2: Continuation turn (message provided)
  if (session.isDone) {
    return {
      reply: "The interview session has already been completed.",
      done: true,
      feedback: session.feedback
    };
  }

  if (message) {
    session.history.push({ role: 'user', content: message });
  }

  // Check if we reached 8 questions completed
  if (session.questionsAskedCount >= 8) {
    // End interview and generate structured feedback
    const feedback = await generateFinalFeedback(session);
    session.isDone = true;
    session.feedback = feedback;

    const closingReply = `Thank you for completing your 31-Day AI Cohort Technical Interview! Based on your responses across ${session.coveredDays.length} key module days, I have generated your final technical assessment report below.`;

    session.history.push({ role: 'assistant', content: closingReply });

    return {
      reply: closingReply,
      done: true,
      feedback
    };
  }

  // Next Question turn
  const nextReply = await generateNextQuestion(session);
  session.history.push({ role: 'assistant', content: nextReply.text });
  session.questionsAskedCount += 1;
  if (nextReply.day && !session.coveredDays.includes(nextReply.day)) {
    session.coveredDays.push(nextReply.day);
  }

  return {
    reply: nextReply.text,
    done: false
  };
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

async function generateInitialQuestion(session: InterviewSessionState): Promise<{ text: string; day?: number }> {
  const ai = getGeminiClient();
  const c = session.candidate;

  const candidateSummary = `
Candidate Name: ${c.member.name}
Role: ${c.member.jobRole}
Experience: ${c.member.yearsExperience} years (${c.member.education})
Missions Status: Passed ${c.signals.missionsCompleted} missions, ${c.signals.missionsFirstTry} on first try, ${c.signals.commitDays} commit days.
Missions Highlights: ${JSON.stringify(c.missions.slice(0, 8))}
`;

  if (ai) {
    try {
      const prompt = `You are a senior technical AI interviewer conducting a professional 1-on-1 interview for the 31-Day Enterprise AI Cohort.
Candidate Context:
${candidateSummary}

Curriculum Context:
${JSON.stringify(COHORT_CURRICULUM.modules)}

Task:
1. Warmly welcome ${c.member.name} in 1-2 sentences referencing their background as a ${c.member.jobRole}.
2. Ask Question #1 focusing on a key topic from the curriculum (Day 7 Embeddings, Day 8 Vector Databases, or Day 10 RAG).
3. Be conversational, direct, and professional. Ask exactly ONE clear technical question.
4. Return a JSON object with:
   - "text": string (the message to send to candidate)
   - "day": number (the curriculum day number this question addresses)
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
          return {
            text: parsed.text,
            day: parsed.day || 7
          };
        }
      }
    } catch (e: any) {
      console.warn("Gemini Initial Question warning (falling back):", e?.message || e);
    }
  }

  const firstDay = c.missions[0]?.day || 7;
  return {
    text: `Hello ${c.member.name}! Welcome to your AI Cohort Technical Interview. As a ${c.member.jobRole} with ${c.member.yearsExperience} years of experience, we'll evaluate your technical depth across RAG, Vector Search, Agentic AI, and Production Systems.\n\nLet's start with Question 1 (Day ${firstDay} - Embeddings & Vector Space): How did you approach document chunking and vector space embeddings in your knowledge base implementation?`,
    day: firstDay
  };
}

async function generateNextQuestion(session: InterviewSessionState): Promise<{ text: string; day?: number }> {
  const ai = getGeminiClient();
  const c = session.candidate;
  const currentCount = session.questionsAskedCount + 1;

  // Available Curriculum Days across the 8 questions
  const availableDays = [7, 8, 10, 12, 16, 22, 28, 31];
  const remainingDays = availableDays.filter(d => !session.coveredDays.includes(d));
  const targetDay = remainingDays[0] || availableDays[(currentCount - 1) % availableDays.length];

  // Get the candidate's last answer
  const userMessages = session.history.filter(m => m.role === 'user');
  const lastUserAnswer = userMessages[userMessages.length - 1]?.content || '';

  if (ai) {
    try {
      const transcript = session.history.map(m => `${m.role.toUpperCase()}: ${m.content}`).join("\n");

      const prompt = `You are a senior technical interviewer for the 31-Day AI Cohort.
Candidate: ${c.member.name} (${c.member.jobRole}, ${c.member.yearsExperience} yrs experience)
Current Question Number: ${currentCount} of 8.
Days Covered So Far: ${session.coveredDays.join(", ")}
Target Curriculum Day for Next Question: Day ${targetDay} (Title: ${COHORT_CURRICULUM.days.find(d => d.day === targetDay)?.title || 'AI Architecture'})

Full Interview Transcript So Far:
${transcript}

Candidate's Most Recent Answer:
"${lastUserAnswer}"

CRITICAL INSTRUCTIONS:
1. You MUST acknowledge or react to specific technical points the candidate mentioned in their last answer (e.g. if they mentioned chunking, cosine similarity, function schemas, HNSW, or Docker).
2. Formulate Question #${currentCount} so that it directly adapts to and builds upon what the candidate just said, while transitioning into Day ${targetDay} concepts.
3. NEVER repeat a question previously asked.
4. Keep your message conversational, direct, and ask exactly ONE technical question.
5. Return JSON with:
   - "text": string
   - "day": number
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
        if (parsed.text && parsed.text.trim().length > 10) {
          return {
            text: parsed.text,
            day: parsed.day || targetDay
          };
        }
      }
    } catch (e: any) {
      console.warn("Gemini Next Question warning (falling back):", e?.message || e);
    }
  }

  return getDynamicFallbackQuestion(lastUserAnswer, currentCount, targetDay, c);
}

function getDynamicFallbackQuestion(
  lastAnswer: string,
  questionNumber: number,
  targetDay: number,
  c: CandidateProfile
): { text: string; day: number } {
  const ansLower = lastAnswer.toLowerCase();
  
  // Acknowledge candidate's key phrase if present
  let ack = "Thank you for detailing your approach.";
  if (ansLower.includes("chunk") || ansLower.includes("overlap")) {
    ack = "I appreciate how you addressed document chunking and overlap boundaries.";
  } else if (ansLower.includes("vector") || ansLower.includes("embedding") || ansLower.includes("hnsw")) {
    ack = "That makes sense regarding your vector index choice and similarity metric.";
  } else if (ansLower.includes("rag") || ansLower.includes("retriev") || ansLower.includes("prompt")) {
    ack = "Great insight on context retrieval and grounding the LLM prompt.";
  } else if (ansLower.includes("agent") || ansLower.includes("tool") || ansLower.includes("mcp")) {
    ack = "Building on your explanation of agent tool calling and state management...";
  } else if (ansLower.includes("docker") || ansLower.includes("k8s") || ansLower.includes("kubernetes")) {
    ack = "Solid points on containerizing and scaling AI microservices.";
  }

  // Dynamic non-repeating question bank indexed by questionNumber & targetDay
  const questionBank: Record<number, { text: string; day: number }> = {
    2: {
      text: `${ack} For Question 2 (Day 8 - Vector Search & Indexing): How did you decide between flat index vs approximate nearest neighbor (like HNSW or IVF) in your vector database setup?`,
      day: 8
    },
    3: {
      text: `${ack} Moving to Question 3 (Day 10 - Advanced RAG & Grounding): When retrieved context is noisy or exceeds the context window, what re-ranking or filtering mechanisms did you implement?`,
      day: 10
    },
    4: {
      text: `${ack} Question 4 (Day 12 - Structured Outputs & Function Calling): How do you validate JSON schemas when the model calls external APIs, and how do you handle invalid tool parameters?`,
      day: 12
    },
    5: {
      text: `${ack} For Question 5 (Day 16 - ReAct Agents & Loop Control): How did you prevent infinite loops or cascading execution errors when your agent calls tools iteratively?`,
      day: 16
    },
    6: {
      text: `${ack} Moving to Question 6 (Day 22 - Multi-Agent Orchestration): How do you handle state sharing and routing between supervisor agents and specialized sub-agents?`,
      day: 22
    },
    7: {
      text: `${ack} Question 7 (Day 28 - Model Context Protocol): How did you implement JSON-RPC tool schemas and security boundaries when connecting your client to MCP servers?`,
      day: 28
    },
    8: {
      text: `${ack} Final Question (Day 31 - Kubernetes & Production Deployment): How do you configure GPU resource limits, health checks, and latency monitoring for your LLM endpoints in production?`,
      day: 31
    }
  };

  const defaultQ = questionBank[questionNumber] || {
    text: `${ack} For Question ${questionNumber} (Day ${targetDay}): How did you address performance trade-offs, error handling, and latency optimization in this module?`,
    day: targetDay
  };

  return defaultQ;
}

async function generateFinalFeedback(session: InterviewSessionState): Promise<FeedbackReportPayload> {
  const ai = getGeminiClient();
  const c = session.candidate;

  if (ai) {
    try {
      const transcript = session.history.map(m => `${m.role.toUpperCase()}: ${m.content}`).join("\n");

      const prompt = `You are the lead AI Evaluator for the 31-Day Enterprise AI Cohort.
Analyze the candidate's complete technical interview transcript and generate an actionable Feedback Report.

Candidate:
Name: ${c.member.name}
Role: ${c.member.jobRole} (${c.member.yearsExperience} yrs exp)
Missions Completed: ${c.signals.missionsCompleted}/31

Interview Transcript:
${transcript}

CRITICAL INSTRUCTIONS:
Base all scores, readiness level, summaries, recommendations, strengths, weaknesses, and topics to revise strictly on ${c.member.name}'s actual interview answers in this transcript.

Provide JSON strictly matching:
- "overallScore": number (0-100 calculated from answer quality, detail depth, and technical accuracy)
- "readinessLevel": string ("Production Ready" | "Interview Ready" | "Developing Depth" | "Needs Core Revision")
- "interviewSummary": string (2-3 sentence overview of this specific interview performance)
- "summary": string (concise summary)
- "strengths": array of 3-5 specific technical strengths demonstrated in the interview
- "weaknesses": array of 2-4 technical weaknesses or missed points in the interview
- "topicsToRevise": array of 2-4 technical topics to revise
- "recommendations": array of 3-4 concrete, actionable recommendations for improvement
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
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              topicsToRevise: { type: Type.ARRAY, items: { type: Type.STRING } },
              recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["overallScore", "readinessLevel", "interviewSummary", "summary", "strengths", "weaknesses", "topicsToRevise", "recommendations"]
          }
        }
      });

      if (response && response.text) {
        const parsed = JSON.parse(response.text);
        if (parsed.summary || parsed.interviewSummary) {
          const strengths = parsed.strengths || ["Strong technical response depth", "Clear domain articulation"];
          const weaknesses = parsed.weaknesses || ["Could elaborate further on system latency trade-offs"];
          const recs = parsed.recommendations || ["Practice benchmarking chunk size vs context retrieval accuracy"];
          return {
            overallScore: parsed.overallScore || 82,
            readinessLevel: parsed.readinessLevel || "Interview Ready",
            interviewSummary: parsed.interviewSummary || parsed.summary,
            summary: parsed.summary || parsed.interviewSummary,
            strengths,
            weaknesses,
            gaps: weaknesses,
            topicsToRevise: parsed.topicsToRevise || ["Vector Search Indexing", "System Scale Trade-offs"],
            recommendations: recs,
            next: recs
          };
        }
      }
    } catch (e: any) {
      console.warn("Gemini Feedback generation warning (falling back):", e?.message || e);
    }
  }

  // Dynamic fallback feedback generator based on candidate transcript & response analysis
  const userMsgs = session.history.filter(m => m.role === 'user');
  const userTexts = userMsgs.map(m => m.content.trim());
  const allText = userTexts.join(" ").toLowerCase();

  const detailedAnswers = userTexts.filter(t => t.length > 30 && !t.toLowerCase().includes("skip"));
  const briefOrSkipped = userTexts.filter(t => t.length <= 30 || t.toLowerCase().includes("skip"));

  const completionRatio = Math.min(1, userMsgs.length > 0 ? detailedAnswers.length / userMsgs.length : 0);
  const keywordHits = ["vector", "chunk", "embedding", "rag", "retriev", "agent", "mcp", "k8s", "docker", "trade-off", "latency", "schema", "prompt"]
    .filter(kw => allText.includes(kw));

  const baseScore = Math.round(completionRatio * 60 + keywordHits.length * 3 + (detailedAnswers.length * 2));
  const overallScore = Math.min(96, Math.max(42, baseScore));

  let readinessLevel = "Needs Core Revision";
  if (overallScore >= 85) readinessLevel = "Production Ready";
  else if (overallScore >= 75) readinessLevel = "Interview Ready";
  else if (overallScore >= 60) readinessLevel = "Developing Depth";

  const curriculumDayTitles: Record<number, string> = {
    7: "Embeddings & Vector Space",
    8: "Vector Search & Indexing",
    10: "Advanced RAG & Grounding",
    12: "Structured Outputs & Function Calling",
    16: "ReAct Agents & Loop Control",
    22: "Multi-Agent Orchestration",
    28: "Model Context Protocol (MCP)",
    31: "Kubernetes & Production Deployment"
  };

  const coveredDayNames = session.coveredDays.map(d => curriculumDayTitles[d] || `Day ${d}`);
  const allDays = [7, 8, 10, 12, 16, 22, 28, 31];
  const missedDays = allDays.filter(d => !session.coveredDays.includes(d));
  const missedDayNames = missedDays.map(d => curriculumDayTitles[d] || `Day ${d}`);

  // Dynamic Strengths
  const strengths: string[] = [];
  if (allText.includes("chunk") || allText.includes("embedding") || allText.includes("vector")) {
    strengths.push(`Demonstrated solid understanding of vector embeddings and document chunking strategies.`);
  }
  if (allText.includes("rag") || allText.includes("retriev") || allText.includes("rerank") || allText.includes("prompt")) {
    strengths.push(`Articulated clear knowledge of context retrieval grounding and noise reduction in RAG pipelines.`);
  }
  if (allText.includes("agent") || allText.includes("tool") || allText.includes("function") || allText.includes("schema")) {
    strengths.push(`Explained agentic execution control and tool schema validation effectively.`);
  }
  if (allText.includes("docker") || allText.includes("k8s") || allText.includes("kubernetes") || allText.includes("mcp")) {
    strengths.push(`Addressed production containerization, infrastructure scaling, or Model Context Protocol boundaries.`);
  }
  if (strengths.length < 2) {
    strengths.push(`Active technical communication aligned with the ${c.member.jobRole} track.`);
    strengths.push(`Direct engagement across candidate's attempted curriculum modules.`);
  }

  // Dynamic Weaknesses
  const weaknesses: string[] = [];
  if (briefOrSkipped.length > 0) {
    weaknesses.push(`Gave brief or minimal answers on ${briefOrSkipped.length} question(s), requiring deeper technical elaboration.`);
  }
  if (missedDayNames.length > 0) {
    weaknesses.push(`Did not complete evaluation prompts on: ${missedDayNames.slice(0, 3).join(", ")}.`);
  }
  if (!allText.includes("latency") && !allText.includes("metric") && !allText.includes("benchmark")) {
    weaknesses.push(`Lacked quantitative performance benchmarks or latency metrics in technical explanations.`);
  }
  if (weaknesses.length < 2) {
    weaknesses.push(`Could further elaborate on edge case failure modes and error recovery strategies.`);
  }

  // Dynamic Topics to Revise
  const topicsToRevise = Array.from(new Set([
    ...missedDayNames,
    ...(briefOrSkipped.length > 0 ? ["Low-Latency Prompting & Context Optimization"] : []),
    "Production System Benchmarking & Microservice Scale"
  ])).slice(0, 4);

  // Dynamic Recommendations
  const recommendations: string[] = [];
  if (briefOrSkipped.length > 0) {
    recommendations.push(`Practice elaborating with complete technical examples on brief topics (${missedDayNames.slice(0, 2).join(", ")}).`);
  }
  recommendations.push(`Practice articulating trade-off analyses (e.g., accuracy vs latency, flat index vs HNSW) in technical discussions.`);
  recommendations.push(`Build hands-on benchmarks comparing chunk sizes and embedding models for ${c.member.jobRole} workflows.`);
  if (recommendations.length < 3) {
    recommendations.push(`Set up observability and monitoring for live model endpoints using Prometheus metrics.`);
  }

  const interviewSummary = `${c.member.name} (${c.member.jobRole}, ${c.member.yearsExperience} yrs experience) completed ${detailedAnswers.length} of ${userMsgs.length || 8} questions with detailed responses (${Math.round(completionRatio * 100)}% detail depth). Covered topics included ${coveredDayNames.slice(0, 3).join(", ") || 'Core AI Architectures'}. ${briefOrSkipped.length > 0 ? `Further study is recommended on skipped or brief topics.` : `Performance demonstrated strong readiness across the curriculum.`}`;

  return {
    overallScore,
    readinessLevel,
    interviewSummary,
    summary: interviewSummary,
    strengths,
    weaknesses,
    gaps: weaknesses,
    topicsToRevise,
    recommendations,
    next: recommendations
  };
}
