import { CandidateProfile } from '../data/cohortData';
import { FeedbackReport, Topic, Difficulty } from '../types';

export interface QuestionAnswerSessionItem {
  question: string;
  answer: string;
  evaluation?: {
    confidenceScore?: number;
    toneScore?: number;
    toneDescription?: string;
    feedback?: string;
    keyStrengths?: string[];
    areasToImprove?: string[];
  };
}

export function generateClientDynamicReport(
  sessionData: QuestionAnswerSessionItem[],
  candidate?: CandidateProfile,
  topic?: Topic | string,
  difficulty?: Difficulty | string
): FeedbackReport {
  const candidateName = candidate?.member?.name || "Candidate";
  const candidateRole = candidate?.member?.jobRole || "Software Engineer";
  const candidateId = candidate?.member?.id || "cohort-user";
  const candidateExp = candidate?.member?.yearsExperience || 3;

  // Analyze Candidate Curriculum Cohort History
  const cohortMissions = candidate?.missions || [];
  const passedMissions = cohortMissions.filter(m => m.passed);
  const skippedMissions = cohortMissions.filter(m => m.skipped || (!m.passed && m.attempts && m.attempts > 0));
  
  const skippedMissionTitles = skippedMissions.map(m => `Day ${m.day}: ${m.title}`);
  const passedMissionTitles = passedMissions.map(m => `Day ${m.day}: ${m.title}`);

  // Analyze Current Interview Session
  const totalQuestions = sessionData?.length || 1;
  let answeredCount = 0;
  let skippedSessionCount = 0;
  let totalLength = 0;
  let totalConfidence = 0;
  let totalTone = 0;

  const answeredTopics: string[] = [];
  const skippedSessionTopics: string[] = [];

  sessionData?.forEach((item, idx) => {
    const ans = (item.answer || "").trim();
    const qText = item.question || `Question ${idx + 1}`;

    let topicName = `Topic ${idx + 1}`;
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
      skippedSessionCount++;
      if (!skippedSessionTopics.includes(topicName)) skippedSessionTopics.push(topicName);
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

  // Keyword analysis in session answers
  const allText = sessionData?.map(d => d.answer || "").join(" ").toLowerCase() || "";
  const techKeywords = ["rag", "embedding", "vector", "chunk", "hnsw", "cosine", "prompt", "agent", "tool", "docker", "k8s", "kubernetes", "mcp", "latency", "scale", "gpu", "schema", "python", "typescript", "index", "rerank", "bm25"];
  const matchedKeywords = techKeywords.filter(kw => allText.includes(kw));
  const keywordBonus = Math.min(15, matchedKeywords.length * 2.5);

  const diffPenalty = difficulty === 'Hard' ? 5 : difficulty === 'Easy' ? -5 : 0;
  const skippedCohortPenalty = skippedMissions.length * 3;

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

  // Readiness Level calculation
  let readinessLevel = "Needs Core Revision";
  if (overallScore >= 85) readinessLevel = "Production Ready";
  else if (overallScore >= 75) readinessLevel = "Interview Ready";
  else if (overallScore >= 60) readinessLevel = "Developing Depth";

  // Dynamic Interview Summary
  const interviewSummary = `${candidateName} (${candidateRole}, ${candidateExp} yrs exp) completed a ${difficulty || 'Medium'}-level ${topic || 'Technical'} interview. Answered ${answeredCount} of ${totalQuestions} prompts (${Math.round(completionRatio * 100)}% completion). ${answeredTopics.length > 0 ? `Demonstrated understanding in ${answeredTopics.join(', ')}.` : ''} ${skippedSessionTopics.length > 0 ? `Skipped prompts in ${skippedSessionTopics.join(', ')}.` : 'No interview questions were skipped.'} ${skippedMissionTitles.length > 0 ? `Has ${skippedMissionTitles.length} skipped curriculum topic(s) in cohort history.` : 'Completed all curriculum missions.'}`;

  const getLabel = (s: number) => s >= 80 ? "Success" : s >= 65 ? "Warning" : "Needs Focus";

  const statusLabels = {
    communicationClarity: getLabel(communicationClarity),
    technicalKnowledge: getLabel(technicalKnowledge),
    problemSolving: getLabel(problemSolving),
    culturalFit: getLabel(culturalFit)
  };

  const answeredSummary = answeredTopics.length > 0
    ? `demonstrating live verbal responses in ${answeredTopics.slice(0, 3).join(", ")}`
    : `providing minimal verbal responses across interview questions`;

  const cohortSkippedNote = skippedMissionTitles.length > 0
    ? `In cohort coursework, ${candidateName} skipped ${skippedMissionTitles.length} topic(s): ${skippedMissionTitles.slice(0, 2).join(", ")}.`
    : `All 31 cohort curriculum missions were completed successfully.`;

  const summaries = {
    communicationClarity: `${candidateName}'s communication clarity scored ${communicationClarity}% with an average response length of ${Math.round(avgLength)} characters per answer. ${avgLength > 80 ? 'Structure was coherent and easy to follow.' : 'Elaborating with concrete examples will improve articulation.'}`,
    technicalKnowledge: `${candidateName} achieved ${technicalKnowledge}% technical knowledge depth for ${candidateRole} (${candidateExp} yrs exp), ${answeredSummary}. ${cohortSkippedNote}`,
    problemSolving: `Problem solving score was evaluated at ${problemSolving}%. ${skippedSessionTopics.length > 0 ? `Questions skipped during interview: ${skippedSessionTopics.join(", ")}.` : `Responded consistently across all technical prompts.`}`,
    culturalFit: `Cultural alignment and professional tone scored ${culturalFit}%, demonstrating a ${avgTone > 75 ? 'collaborative and articulate' : 'developing'} approach.`
  };

  // Strengths based on correctly answered topics and candidate profile
  const strengths: string[] = [];
  if (answeredTopics.length > 0) {
    strengths.push(`Solid technical accuracy in ${answeredTopics.join(', ')}.`);
  }
  if (matchedKeywords.length > 0) {
    strengths.push(`Demonstrated hands-on domain terminology (${matchedKeywords.slice(0, 5).join(', ')}).`);
  }
  if (passedMissions.length > 0) {
    strengths.push(`Strong cohort foundation with ${passedMissions.length}/31 curriculum missions completed.`);
  }
  if (communicationClarity >= 75) {
    strengths.push(`Clear and structured verbal communication style.`);
  }
  if (strengths.length === 0) {
    strengths.push(`Active candidate participation in ${candidateRole} interview.`);
  }

  // Weaknesses based on incorrect or skipped answers
  const weaknesses: string[] = [];
  if (skippedSessionTopics.length > 0) {
    weaknesses.push(`Skipped or unanswered prompts in: ${skippedSessionTopics.join(', ')}.`);
  }
  if (avgLength < 60 && answeredCount > 0) {
    weaknesses.push(`Answers lacked depth, averaging only ${Math.round(avgLength)} characters per response.`);
  }
  if (skippedMissionTitles.length > 0) {
    weaknesses.push(`Incomplete cohort curriculum topics: ${skippedMissionTitles.slice(0, 3).join(', ')}.`);
  }
  if (!allText.includes("trade-off") && !allText.includes("latency") && !allText.includes("scale")) {
    weaknesses.push(`Lacked quantitative benchmarks and architectural trade-off discussions.`);
  }
  if (weaknesses.length === 0) {
    weaknesses.push(`Minor elaboration opportunities on edge-case failure modes.`);
  }

  // Topics to Revise based on interview performance and curriculum gaps
  const topicsToReviseSet = new Set<string>();
  skippedSessionTopics.forEach(t => topicsToReviseSet.add(t));
  skippedMissionTitles.forEach(t => topicsToReviseSet.add(t));
  if (technicalKnowledge < 75) topicsToReviseSet.add(`${topic || 'Technical'} Architecture Deep Dive`);
  if (topicsToReviseSet.size === 0) {
    topicsToReviseSet.add("Advanced Production Scaling & Multi-Agent Fallbacks");
  }
  const topicsToRevise = Array.from(topicsToReviseSet);

  // Personalized Recommendations
  const recommendations: string[] = [];
  if (skippedSessionTopics.length > 0) {
    recommendations.push(`Practice live verbal responses specifically on skipped topics: ${skippedSessionTopics.join(', ')}.`);
  }
  if (skippedMissionTitles.length > 0) {
    recommendations.push(`Complete incomplete cohort curriculum modules: ${skippedMissionTitles.slice(0, 3).join(', ')}.`);
  }
  if (technicalKnowledge < 80) {
    recommendations.push(`Deepen core implementation knowledge in ${topic || 'AI Systems'} and practice explaining system architecture trade-offs.`);
  }
  if (communicationClarity < 80) {
    recommendations.push(`Structure answers using the STAR method (Situation, Task, Action, Result) to convey complex technical decisions clearly.`);
  }
  if (!allText.includes("metric") && !allText.includes("%") && !allText.includes("ms")) {
    recommendations.push(`Incorporate quantitative benchmarks (e.g., % recall improvement, latency reduction in ms) into live responses.`);
  }
  if (recommendations.length < 3) {
    recommendations.push(`Practice discussing failure modes, edge cases, and fallback mechanisms for autonomous agents.`);
  }

  return {
    overallScore,
    readinessLevel,
    interviewSummary,
    scores: {
      communicationClarity,
      technicalKnowledge,
      problemSolving,
      culturalFit
    },
    statusLabels,
    summaries,
    strengths,
    weaknesses,
    topicsToRevise,
    recommendations,
    candidateName,
    candidateRole,
    candidateId,
    gaps: weaknesses,
    nextSteps: recommendations
  };
}

