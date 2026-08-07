import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { processInterviewRequest } from "./server/interviewAgent";
import { CANDIDATE_PROFILES, COHORT_CURRICULUM } from "./src/data/cohortData";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client lazily or gracefully handle missing key
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set. API endpoints will fallback to rule-based responses.");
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

// Helper function to invoke Gemini API with primary and fallback models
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

// API Health
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", geminiAvailable: !!process.env.GEMINI_API_KEY });
});

// GET Candidates List
app.get("/api/candidates", (_req, res) => {
  res.json({ candidates: CANDIDATE_PROFILES });
});

// GET Cohort Curriculum
app.get("/api/curriculum", (_req, res) => {
  res.json(COHORT_CURRICULUM);
});

// POST /api/interview - Primary HTTP Endpoint for Hackathon Technical Spec
app.post("/api/interview", async (req, res) => {
  try {
    const responsePayload = await processInterviewRequest(req.body);
    return res.json(responsePayload);
  } catch (error: any) {
    console.error("Error processing /api/interview:", error);
    return res.status(400).json({
      error: error.message || "Failed to process interview request"
    });
  }
});

// API Endpoint to generate customized interview questions
app.post("/api/interview/questions", async (req, res) => {
  const { role, topic, difficulty, candidate, count = 5 } = req.body;
  const ai = getGeminiClient();

  const candidateInfo = candidate?.member 
    ? `Candidate: ${candidate.member.name}, Role: ${candidate.member.jobRole}, Experience: ${candidate.member.yearsExperience} yrs (${candidate.member.education})`
    : `Target Role: ${role || 'Software Engineer'}`;

  if (ai) {
    try {
      const prompt = `Generate ${count} realistic, challenging interview questions tailored for ${candidateInfo} on topic "${topic || 'General'}" at difficulty level "${difficulty || 'Medium'}". Provide structured JSON output with question text, suggested time limit in seconds, and key evaluation criteria.`;

      const response = await callGeminiApi(ai, {
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                question: { type: Type.STRING },
                topic: { type: Type.STRING },
                difficulty: { type: Type.STRING },
                timeLimitSeconds: { type: Type.NUMBER },
                expectedKeyPoints: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["id", "question", "topic", "difficulty", "timeLimitSeconds"]
            }
          }
        }
      });

      if (response && response.text) {
        const parsed = JSON.parse(response.text);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return res.json({ questions: parsed });
        }
      }
    } catch (error: any) {
      console.warn("Gemini Question Generation Warning (falling back):", error?.message || error);
    }
  }

  // Fallback preset questions if key is missing or model quota exceeded
  return res.json({
    questions: [
      {
        id: "q1",
        question: "Tell me about a time you faced a critical technical failure or project setback and how you handled it.",
        topic: topic || "Behavioral",
        difficulty: difficulty || "Medium",
        timeLimitSeconds: 300,
        expectedKeyPoints: ["Situation context", "Action taken", "Learnings & outcome"]
      },
      {
        id: "q2",
        question: `How do you approach architectural decisions when scaling a system for high availability in a ${role || 'Software Engineering'} setting?`,
        topic: topic || "Technical",
        difficulty: difficulty || "Hard",
        timeLimitSeconds: 360,
        expectedKeyPoints: ["System design principles", "Trade-offs", "Monitoring"]
      },
      {
        id: "q3",
        question: "Describe how you align technical constraints with product goals when communicating with non-technical stakeholders.",
        topic: topic || "General",
        difficulty: difficulty || "Medium",
        timeLimitSeconds: 240,
        expectedKeyPoints: ["Communication clarity", "Empathy", "Prioritization"]
      }
    ]
  });
});

// API Endpoint to evaluate candidate's answer to a question
app.post("/api/interview/evaluate", async (req, res) => {
  const { question, answer, role, topic, difficulty } = req.body;
  const ai = getGeminiClient();

  if (ai && answer && answer.trim().length >= 5) {
    try {
      const prompt = `Evaluate the candidate's interview answer for a ${role || 'candidate'} interview.
Question: "${question}"
Candidate Answer: "${answer}"
Role: ${role || 'General'}
Topic: ${topic || 'General'}
Difficulty: ${difficulty || 'Medium'}

Provide a strict, professional evaluation in JSON format with:
- confidenceScore (number 0-100)
- toneScore (number 0-100)
- toneDescription (short label like "Professional", "Articulate", "Hesitant")
- feedback (constructive 2-3 sentences)
- keyStrengths (array of strings)
- areasToImprove (array of strings)`;

      const response = await callGeminiApi(ai, {
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              confidenceScore: { type: Type.NUMBER },
              toneScore: { type: Type.NUMBER },
              toneDescription: { type: Type.STRING },
              feedback: { type: Type.STRING },
              keyStrengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              areasToImprove: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["confidenceScore", "toneScore", "toneDescription", "feedback", "keyStrengths", "areasToImprove"]
          }
        }
      });

      if (response && response.text) {
        const parsed = JSON.parse(response.text);
        if (parsed.confidenceScore !== undefined) {
          return res.json(parsed);
        }
      }
    } catch (error: any) {
      console.warn("Gemini Answer Evaluation Warning (falling back):", error?.message || error);
    }
  }

  // Dynamic heuristics evaluation fallback if key is missing, rate limited, or model fails
  const ansText = (answer || "").trim();
  const length = ansText.length;
  const isSkipped = length < 10 || ansText.toLowerCase().includes("skip");
  
  if (isSkipped) {
    return res.json({
      confidenceScore: 35,
      toneScore: 40,
      toneDescription: "Skipped / Minimal",
      feedback: `This question regarding "${(question || '').slice(0, 50)}..." was skipped or answered with insufficient depth.`,
      keyStrengths: ["Question recognized"],
      areasToImprove: [`Study and practice core concepts for: ${(question || '').slice(0, 60)}`]
    });
  }

  // Detect technical keywords in answer
  const lower = ansText.toLowerCase();
  const techTerms = ["vector", "rag", "embedding", "chunk", "hnsw", "cosine", "prompt", "agent", "schema", "docker", "k8s", "latency", "scale", "index", "mcp", "python", "typescript", "vertex", "gemini", "model"];
  const foundTerms = techTerms.filter(t => lower.includes(t));
  const keywordScore = Math.min(25, foundTerms.length * 5);

  const confidenceScore = Math.min(98, Math.max(50, Math.round(55 + Math.min(25, length / 8) + keywordScore)));
  const toneScore = Math.min(98, Math.max(60, Math.round(65 + Math.min(20, length / 10) + (foundTerms.length > 0 ? 10 : 0))));
  
  const toneDesc = confidenceScore >= 85 ? "Articulate & Highly Technical" : confidenceScore >= 70 ? "Professional & Clear" : "Developing Depth";

  const feedback = foundTerms.length > 0
    ? `Strong technical explanation addressing key elements (${foundTerms.slice(0, 3).join(", ")}). Consider including concrete latency or precision metrics to strengthen impact.`
    : `Clear response with direct phrasing. Incorporating specific architectural terminology and trade-off analysis will further raise your score.`;

  return res.json({
    confidenceScore,
    toneScore,
    toneDescription: toneDesc,
    feedback,
    keyStrengths: foundTerms.length > 0 
      ? [`Applied core concepts: ${foundTerms.slice(0, 2).join(", ")}`, "Structured response"]
      : ["Clear communication", "Direct answer"],
    areasToImprove: foundTerms.length > 0
      ? ["Provide quantitative performance metrics", "Discuss trade-offs and edge case handling"]
      : ["Incorporate specific domain terminology", "Elaborate on personal contributions and results"]
  });
});

// API Endpoint to generate final interview summary report
app.post("/api/interview/report", async (req, res) => {
  const { sessionData, candidate, topic, difficulty } = req.body; // array of { question, answer, evaluation }
  const ai = getGeminiClient();

  const candidateName = candidate?.member?.name || "Candidate";
  const candidateRole = candidate?.member?.jobRole || "Software Engineer";
  const candidateId = candidate?.member?.id || "cohort-user";
  const candidateExp = candidate?.member?.yearsExperience || 3;
  const completedMissions = candidate?.signals?.missionsCompleted || 0;

  // Cohort missions breakdown
  const cohortMissions = candidate?.missions || [];
  const passedMissions = cohortMissions.filter((m: any) => m.passed);
  const skippedMissions = cohortMissions.filter((m: any) => m.skipped || (!m.passed && m.attempts && m.attempts > 0));
  const skippedMissionTitles = skippedMissions.map((m: any) => `Day ${m.day}: ${m.title}`);

  if (ai && sessionData && sessionData.length > 0) {
    try {
      const prompt = `Synthesize an aggregate Feedback Report for an AI Interview session.
Candidate Profile:
- Name: ${candidateName}
- Target Role: ${candidateRole} (${candidateExp} years experience)
- Curriculum Missions Completed: ${completedMissions}/31
- Curriculum Topics Skipped/Incomplete in Cohort: ${skippedMissionTitles.length > 0 ? skippedMissionTitles.join(", ") : "None (completed all)"}
- Session Topic: ${topic || 'General'}
- Difficulty: ${difficulty || 'Medium'}

Turn-by-turn Live Session Data (Questions, Answers, Evaluations):
${JSON.stringify(sessionData, null, 2)}

CRITICAL INSTRUCTIONS:
1. Base all scores, readiness level, summaries, status labels, recommendations, strengths, weaknesses, and topics to revise directly and uniquely on ${candidateName}'s actual responses, role, skipped curriculum topics, and technical depth.
2. If the candidate answered thoroughly with technical keywords, reflect high scores in technicalKnowledge and problemSolving.
3. If the candidate gave brief answers or skipped questions, lower the relevant score categories and explicitly state which topics were skipped or lacked depth.
4. Output JSON strictly matching:
- candidateName: string ("${candidateName}")
- candidateRole: string ("${candidateRole}")
- candidateId: string ("${candidateId}")
- overallScore (0-100)
- readinessLevel: string ("Production Ready" | "Interview Ready" | "Developing Depth" | "Needs Core Revision")
- interviewSummary: string (A 2-3 sentence overview of this specific interview performance and candidate readiness)
- scores: { communicationClarity (0-100), technicalKnowledge (0-100), problemSolving (0-100), culturalFit (0-100) }
- statusLabels: { communicationClarity ("Success"|"Warning"|"Needs Focus"), technicalKnowledge, problemSolving, culturalFit }
- summaries: { communicationClarity (1-2 sentences referencing ${candidateName}), technicalKnowledge, problemSolving, culturalFit }
- strengths: array of 3-4 key technical strengths demonstrated in this interview.
- weaknesses: array of 2-4 specific weaknesses or missed points in this interview.
- topicsToRevise: array of 2-4 specific curriculum/technical topics to revise.
- recommendations: array of 3-4 specific, actionable tips directly addressing ${candidateName}'s performance and curriculum gaps.`;

      const response = await callGeminiApi(ai, {
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              candidateName: { type: Type.STRING },
              candidateRole: { type: Type.STRING },
              candidateId: { type: Type.STRING },
              overallScore: { type: Type.NUMBER },
              readinessLevel: { type: Type.STRING },
              interviewSummary: { type: Type.STRING },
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
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              weaknesses: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              topicsToRevise: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["overallScore", "readinessLevel", "interviewSummary", "scores", "statusLabels", "summaries", "strengths", "weaknesses", "topicsToRevise", "recommendations"]
          }
        }
      });

      if (response && response.text) {
        const parsed = JSON.parse(response.text);
        if (parsed.overallScore !== undefined) {
          return res.json({
            candidateName,
            candidateRole,
            candidateId,
            ...parsed
          });
        }
      }
    } catch (error: any) {
      console.warn("Gemini Report Generation Warning (falling back):", error?.message || error);
    }
  }

  // Dynamic fallback synthesis report
  const totalQuestions = sessionData?.length || 1;
  let answeredCount = 0;
  let skippedCount = 0;
  let totalLength = 0;
  let totalConfidence = 0;
  let totalTone = 0;

  const answeredTopics: string[] = [];
  const skippedTopics: string[] = [];

  sessionData?.forEach((item: any, idx: number) => {
    const ans = (item.answer || "").trim();
    const qText = item.question || `Question ${idx + 1}`;

    let topicName = `Module ${idx + 1}`;
    if (qText.toLowerCase().includes("embedding") || qText.toLowerCase().includes("chunk")) topicName = "Embeddings & Chunking";
    else if (qText.toLowerCase().includes("vector") || qText.toLowerCase().includes("index") || qText.toLowerCase().includes("hnsw")) topicName = "Vector Search & Indexing";
    else if (qText.toLowerCase().includes("rag") || qText.toLowerCase().includes("retriev")) topicName = "RAG & Grounding";
    else if (qText.toLowerCase().includes("function") || qText.toLowerCase().includes("schema") || qText.toLowerCase().includes("tool")) topicName = "Structured Output & Function Calling";
    else if (qText.toLowerCase().includes("agent") || qText.toLowerCase().includes("loop")) topicName = "Agent Control Loops";
    else if (qText.toLowerCase().includes("multi-agent") || qText.toLowerCase().includes("orchestrat")) topicName = "Multi-Agent Systems";
    else if (qText.toLowerCase().includes("mcp") || qText.toLowerCase().includes("protocol")) topicName = "Model Context Protocol";
    else if (qText.toLowerCase().includes("k8s") || qText.toLowerCase().includes("docker") || qText.toLowerCase().includes("production")) topicName = "Production AI & Kubernetes";

    if (ans.length > 15 && !ans.toLowerCase().includes("skip")) {
      answeredCount++;
      totalLength += ans.length;
      if (!answeredTopics.includes(topicName)) answeredTopics.push(topicName);
    } else {
      skippedCount++;
      if (!skippedTopics.includes(topicName)) skippedTopics.push(topicName);
    }

    if (item.evaluation) {
      totalConfidence += item.evaluation.confidenceScore || 70;
      totalTone += item.evaluation.toneScore || 75;
    } else {
      totalConfidence += ans.length > 80 ? 82 : ans.length > 20 ? 68 : 45;
      totalTone += ans.length > 80 ? 85 : ans.length > 20 ? 70 : 50;
    }
  });

  const avgLength = totalLength / (answeredCount || 1);
  const avgConfidence = totalConfidence / totalQuestions;
  const avgTone = totalTone / totalQuestions;
  const completionRatio = answeredCount / totalQuestions;

  const allText = sessionData?.map((d: any) => d.answer || "").join(" ").toLowerCase() || "";
  const techKeywords = ["rag", "embedding", "vector", "chunk", "hnsw", "cosine", "prompt", "agent", "tool", "docker", "k8s", "kubernetes", "mcp", "latency", "scale", "gpu", "schema", "python", "typescript", "index", "rerank", "bm25"];
  const matchedKeywords = techKeywords.filter(kw => allText.includes(kw));
  const keywordBonus = Math.min(15, matchedKeywords.length * 2.5);

  const diffPenalty = difficulty === 'Hard' ? 5 : difficulty === 'Easy' ? -5 : 0;
  const skippedCohortPenalty = skippedMissionTitles.length * 3;

  const technicalKnowledge = Math.min(98, Math.max(35, Math.round(
    (completionRatio * 45) + (avgConfidence * 0.35) + keywordBonus - diffPenalty - (skippedCohortPenalty * 0.5)
  )));

  const communicationClarity = Math.min(98, Math.max(35, Math.round(
    (avgTone * 0.5) + Math.min(35, avgLength / 4) + (completionRatio * 15)
  )));

  const problemSolving = Math.min(98, Math.max(30, Math.round(
    (technicalKnowledge * 0.45) + (completionRatio * 35) + (allText.includes("trade-off") || allText.includes("because") || allText.includes("however") ? 12 : 0)
  )));

  const culturalFit = Math.min(98, Math.max(45, Math.round(
    (communicationClarity * 0.4) + (avgTone * 0.4) + (completionRatio * 20)
  )));

  const overallScore = Math.round(
    technicalKnowledge * 0.35 + problemSolving * 0.30 + communicationClarity * 0.20 + culturalFit * 0.15
  );

  const getLabel = (s: number) => s >= 80 ? "Success" : s >= 65 ? "Warning" : "Needs Focus";

  const statusLabels = {
    communicationClarity: getLabel(communicationClarity),
    technicalKnowledge: getLabel(technicalKnowledge),
    problemSolving: getLabel(problemSolving),
    culturalFit: getLabel(culturalFit)
  };

  const answeredSummary = answeredTopics.length > 0
    ? `demonstrating active responses in ${answeredTopics.slice(0, 3).join(", ")}`
    : `providing limited responses across topics`;

  const cohortNote = skippedMissionTitles.length > 0
    ? `In cohort coursework, ${candidateName} skipped ${skippedMissionTitles.length} topic(s): ${skippedMissionTitles.slice(0, 2).join(", ")}.`
    : `All 31 cohort curriculum missions were completed successfully.`;

  const summaries = {
    communicationClarity: `${candidateName}'s communication clarity scored ${communicationClarity}% with an average answer length of ${Math.round(avgLength)} characters per response. ${avgLength > 80 ? 'Explanations showed good structure.' : 'Expanding with detailed examples will increase clarity.'}`,
    technicalKnowledge: `${candidateName} achieved ${technicalKnowledge}% technical depth in ${topic || 'AI Systems'}, ${answeredSummary}. ${cohortNote}`,
    problemSolving: `Problem solving score was evaluated at ${problemSolving}%. ${skippedTopics.length > 0 ? `Skipped during interview: ${skippedTopics.join(", ")}.` : `All evaluation topics were addressed consistently.`}`,
    culturalFit: `Cultural alignment and collaborative phrasing scored ${culturalFit}%, demonstrating a ${avgTone > 75 ? 'professional and articulate' : 'developing'} approach for a ${candidateRole}.`
  };

  const recommendations: string[] = [];
  if (skippedMissionTitles.length > 0) {
    recommendations.push(`Deepen preparation on skipped cohort curriculum topics: ${skippedMissionTitles.join(', ')}.`);
  }
  if (skippedTopics.length > 0) {
    recommendations.push(`Practice answering technical questions on skipped interview topics: ${skippedTopics.join(', ')}.`);
  }
  if (technicalKnowledge < 80) {
    recommendations.push(`Review core technical implementation details for ${topic || 'AI Systems'} and practice explaining architectural choices.`);
  }
  if (communicationClarity < 80) {
    recommendations.push(`Use structured frameworks like STAR (Situation, Task, Action, Result) to format your answers clearly.`);
  }
  if (!allText.includes("metric") && !allText.includes("%") && !allText.includes("ms")) {
    recommendations.push(`Incorporate measurable business and technical metrics (e.g., % throughput increase, latency reduction in ms) into your explanations.`);
  }
  if (recommendations.length < 3) {
    recommendations.push(`Practice articulating trade-offs between system speed, accuracy, and deployment cost.`);
  }

  const strengths: string[] = [];
  if (matchedKeywords.length > 0) strengths.push(`Demonstrated hands-on terminology in ${matchedKeywords.slice(0, 4).join(', ')}.`);
  if (passedMissions.length > 20) strengths.push(`Completed ${passedMissions.length}/31 cohort curriculum missions.`);
  if (communicationClarity >= 75) strengths.push(`Articulate and structured verbal communication style.`);

  const gaps: string[] = [];
  if (skippedMissionTitles.length > 0) gaps.push(`Skipped curriculum topics: ${skippedMissionTitles.slice(0, 3).join(', ')}.`);
  if (skippedTopics.length > 0) gaps.push(`Unanswered or brief responses during live session: ${skippedTopics.join(', ')}.`);

  return res.json({
    candidateName,
    candidateRole,
    candidateId,
    overallScore,
    scores: {
      communicationClarity,
      technicalKnowledge,
      problemSolving,
      culturalFit
    },
    statusLabels,
    summaries,
    recommendations,
    strengths,
    gaps
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
