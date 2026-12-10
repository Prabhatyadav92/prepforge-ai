import env from '../config/env.js';

const HR_QUESTION_BANK = {
  Easy: [
    'Tell me about yourself and what sparked your interest in full-stack software development.',
    'Describe a project you built during college that you are most proud of. What was your exact contribution?',
    'How do you prioritize tasks when multiple deadlines or exam/placement schedules overlap?',
    'Why do you want to work as a MERN Stack / Software Developer at a fast-paced engineering team?',
    'Tell me about a time you learned a new technology quickly to solve a real problem.',
  ],
  Medium: [
    'Walk me through a difficult technical bug or team disagreement you faced in a project and how you resolved it.',
    'How do you handle constructive or critical feedback during a code review?',
    'Describe a situation where you had to make a trade-off between shipping fast and code quality.',
    'Tell me about a failure or mistake in a project and what concrete change you adopted afterward.',
    'How do you stay calm and structured when you get stuck on an unfamiliar problem during an interview?',
  ],
  Hard: [
    'Describe a time you took ownership of an ambiguous problem without clear requirements and drove it to completion.',
    'Tell me about a conflict of technical opinion with a teammate or mentor—how did you reach consensus?',
    'If you join a team with legacy undocumented code and tight sprint deadlines, what is your 30-day plan?',
    'What is the hardest architectural decision you made in your capstone/internship project, and what would you do differently today?',
    'Where do you see your engineering career in 3 years, and what skill gaps are you actively closing right now?',
  ],
};

function clampScore(n) {
  return Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
}

async function callLLMJson({ systemPrompt, userPrompt }) {
  if (!env.llmApiKey) return null;

  const isGroq = env.llmProvider === 'groq' || env.llmApiKey.startsWith('gsk_');
  const isGemini = env.llmProvider === 'gemini' || env.llmApiKey.startsWith('AIza');

  try {
    if (isGemini) {
      const geminiModel = env.llmModel === 'gpt-4o-mini' ? 'gemini-2.0-flash' : env.llmModel;
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${env.llmApiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.4 },
        }),
      });
      if (!res.ok) return null;
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      return text ? JSON.parse(text) : null;
    }

    // OpenAI or Groq OpenAI-compatible Chat Completions
    const endpoint = isGroq
      ? 'https://api.groq.com/openai/v1/chat/completions'
      : 'https://api.openai.com/v1/chat/completions';
    const model = isGroq && env.llmModel === 'gpt-4o-mini' ? 'openai/gpt-oss-120b' : env.llmModel || 'gpt-4o-mini';

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.llmApiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const content = json?.choices?.[0]?.message?.content;
    return content ? JSON.parse(content) : null;
  } catch {
    return null;
  }
}

function buildFallbackOpeningQuestion({ category, difficulty, user, retrievedContext }) {
  if (category === 'HR') {
    const bank = HR_QUESTION_BANK[difficulty] || HR_QUESTION_BANK.Medium;
    return `Welcome ${user.fullName?.split(' ')[0] || 'there'}! Let's begin your ${difficulty} HR & Behavioral mock interview. ${bank[0]}`;
  }

  const refQs = retrievedContext?.referenceQuestions || [];
  const matchingDiff = refQs.find((q) => q.difficulty === difficulty) || refQs[0];
  if (matchingDiff) {
    return `Welcome to your ${category} (${difficulty}) technical interview. Let's start with a foundational question: ${matchingDiff.prompt}`;
  }

  return `Welcome to your ${category} (${difficulty}) technical interview. To kick things off, explain the core architecture and one real-world performance consideration when working with ${category}.`;
}

function evaluateAnswerLocally({ category, difficulty, questionText, candidateAnswer, retrievedContext, turnIndex, maxQuestions }) {
  const words = candidateAnswer.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lowerAns = candidateAnswer.toLowerCase();

  // Check keyword overlap against retrieved reference questions & topic summaries
  const refQ =
    retrievedContext?.referenceQuestions?.find((q) =>
      questionText.toLowerCase().includes(q.prompt.toLowerCase().slice(0, 28))
    ) || retrievedContext?.referenceQuestions?.[turnIndex % Math.max(1, retrievedContext?.referenceQuestions?.length || 1)];

  const keyPoints = refQ?.keyPoints || [];
  const topicKeywords = (retrievedContext?.topics || [])
    .flatMap((t) => t.title.toLowerCase().split(/\W+/))
    .filter((w) => w.length > 3);

  const matchedKeyPoints = keyPoints.filter((kp) =>
    kp
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 3)
      .some((w) => lowerAns.includes(w))
  );

  const keywordHits = topicKeywords.filter((kw) => lowerAns.includes(kw)).length;

  const baseLengthScore =
    wordCount >= 45 ? 82 : wordCount >= 25 ? 72 : wordCount >= 12 ? 58 : 38;
  const keyPointBonus =
    keyPoints.length > 0
      ? Math.round((matchedKeyPoints.length / keyPoints.length) * 18)
      : Math.min(15, keywordHits * 4);

  const technicalScore = clampScore(baseLengthScore + keyPointBonus - (difficulty === 'Hard' ? 4 : 0));
  const conceptualScore = clampScore(baseLengthScore + Math.min(16, keywordHits * 3));
  const communicationScore = clampScore(
    wordCount >= 30 && /because|therefore|example|for instance|first|second|trade-off|however/i.test(candidateAnswer)
      ? 86
      : wordCount >= 18
      ? 74
      : 55
  );

  const strengths = [];
  if (wordCount >= 25) strengths.push('Provided a structured explanation with helpful detail.');
  if (matchedKeyPoints.length > 0) {
    strengths.push(`Covered key concept(s): ${matchedKeyPoints.slice(0, 2).join(', ')}.`);
  }
  if (/example|scenario|project|use case/i.test(candidateAnswer)) {
    strengths.push('Anchored explanation with practical real-world context.');
  }
  if (strengths.length === 0) {
    strengths.push('Attempted the core question directly.');
  }

  const gaps = [];
  if (wordCount < 20) {
    gaps.push('Answer was brief; expand on edge cases, internals, and why it matters in production.');
  }
  const missedKeyPoints = keyPoints.filter((kp) => !matchedKeyPoints.includes(kp));
  if (missedKeyPoints.length > 0) {
    gaps.push(`Consider explicitly addressing: ${missedKeyPoints.slice(0, 2).join('; ')}.`);
  }
  if (gaps.length === 0) {
    gaps.push('Could add concrete trade-offs or failure scenarios to reach senior-level depth.');
  }

  const idealAnswerOutline =
    refQ?.sampleAnswer ||
    `A strong ${category} answer defines the core mechanism clearly, contrasts alternatives/trade-offs, and cites a concrete production example or edge case.`;

  let nextQuestion = null;
  let followUpReason = '';

  if (turnIndex + 1 < maxQuestions) {
    if (category === 'HR') {
      const bank = HR_QUESTION_BANK[difficulty] || HR_QUESTION_BANK.Medium;
      nextQuestion = bank[(turnIndex + 1) % bank.length];
      followUpReason = 'Progressing to next behavioral competency dimension.';
    } else if (technicalScore < 68 && !questionText.toLowerCase().includes('follow-up')) {
      followUpReason = 'Probing deeper to clarify an under-explained technical concept.';
      nextQuestion = `Follow-up: You touched on the main idea, but let's go deeper—can you walk through an edge case, failure mode, or internal mechanism behind your previous answer in ${category}?`;
    } else {
      const candidateQs = (retrievedContext?.referenceQuestions || []).filter(
        (q) => !questionText.toLowerCase().includes(q.prompt.toLowerCase().slice(0, 24))
      );
      const picked = candidateQs[turnIndex % Math.max(1, candidateQs.length)];
      if (picked) {
        followUpReason = `Advancing to ${picked.topic?.title || category} to assess breadth.`;
        nextQuestion = `Great—let's shift to ${picked.topic?.title || category}. ${picked.prompt}`;
      } else {
        const nextTopic = retrievedContext?.topics?.[(turnIndex + 1) % Math.max(1, retrievedContext?.topics?.length || 1)];
        followUpReason = `Exploring ${nextTopic?.title || category} trade-offs.`;
        nextQuestion = `Next question on ${nextTopic?.title || category}: How would you design or optimize this in a production MERN application, and what common mistake would you avoid?`;
      }
    }
  }

  return {
    evaluation: {
      technicalScore,
      conceptualScore,
      communicationScore,
      strengths,
      gaps,
      idealAnswerOutline,
      followUpReason,
    },
    nextQuestion,
  };
}

export async function generateOpeningQuestion({ category, difficulty, user, retrievedContext }) {
  const topicTitles = (retrievedContext?.topics || []).map((t) => t.title).join(', ');
  const llmResult = await callLLMJson({
    systemPrompt:
      'You are a senior technical interviewer at a top product engineering company conducting a realistic placement/MERN interview. Ask ONE clear, focused opening question. Return strict JSON: { "question": "..." }.',
    userPrompt: `Candidate: ${user.fullName}, Target Role: ${user.targetRole}, Experience: ${user.experienceLevel}.
Interview Category: ${category}, Difficulty: ${difficulty}.
Relevant Curriculum Context: ${topicTitles || category}.`,
  });

  if (llmResult?.question) {
    return llmResult.question;
  }

  return buildFallbackOpeningQuestion({ category, difficulty, user, retrievedContext });
}

export async function evaluateAndGenerateFollowUp({
  category,
  difficulty,
  questionText,
  candidateAnswer,
  conversationHistory,
  retrievedContext,
  turnIndex,
  maxQuestions,
}) {
  const isLastTurn = turnIndex + 1 >= maxQuestions;
  const contextSnippet = (retrievedContext?.topics || [])
    .slice(0, 4)
    .map((t) => `- ${t.title}: ${t.summary}`)
    .join('\n');

  const llmResult = await callLLMJson({
    systemPrompt: `You are an expert technical interviewer evaluating a candidate's response in ${category} (${difficulty}).
Return strict JSON with keys:
{
  "evaluation": {
    "technicalScore": 0-100,
    "conceptualScore": 0-100,
    "communicationScore": 0-100,
    "strengths": ["..."],
    "gaps": ["..."],
    "idealAnswerOutline": "...",
    "followUpReason": "..."
  },
  "nextQuestion": ${isLastTurn ? 'null' : '"ONE adaptive follow-up or next-topic interview question"'}
}`,
    userPrompt: `Context Topics:\n${contextSnippet}\n\nRecent Conversation:\n${conversationHistory
      .slice(-6)
      .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
      .join('\n')}\n\nQuestion Asked: ${questionText}\nCandidate Answer: ${candidateAnswer}\nTurn ${turnIndex + 1} of ${maxQuestions}.`,
  });

  if (llmResult?.evaluation) {
    return {
      evaluation: {
        technicalScore: clampScore(llmResult.evaluation.technicalScore),
        conceptualScore: clampScore(llmResult.evaluation.conceptualScore),
        communicationScore: clampScore(llmResult.evaluation.communicationScore),
        strengths: llmResult.evaluation.strengths || [],
        gaps: llmResult.evaluation.gaps || [],
        idealAnswerOutline: llmResult.evaluation.idealAnswerOutline || '',
        followUpReason: llmResult.evaluation.followUpReason || '',
      },
      nextQuestion: isLastTurn ? null : llmResult.nextQuestion || null,
    };
  }

  return evaluateAnswerLocally({
    category,
    difficulty,
    questionText,
    candidateAnswer,
    retrievedContext,
    turnIndex,
    maxQuestions,
  });
}

export async function generateInterviewReport({
  category,
  difficulty,
  responses,
  retrievedContext,
}) {
  const count = Math.max(1, responses.length);
  const avgTech = clampScore(
    responses.reduce((s, r) => s + (r.aiEvaluation?.technicalScore || 0), 0) / count
  );
  const avgConcept = clampScore(
    responses.reduce((s, r) => s + (r.aiEvaluation?.conceptualScore || 0), 0) / count
  );
  const avgComm = clampScore(
    responses.reduce((s, r) => s + (r.aiEvaluation?.communicationScore || 0), 0) / count
  );
  const overallScore = clampScore(avgTech * 0.45 + avgConcept * 0.35 + avgComm * 0.2);

  const suggestedTopics = (retrievedContext?.topics || []).slice(0, 3).map((t) => ({
    topic: t.topicId,
    title: t.title,
    subjectSlug: t.subjectSlug,
    topicSlug: t.topicSlug,
    reason: `Strengthen ${t.subjectName} fundamentals highlighted during your ${category} interview.`,
  }));

  const nextCategoryMap = {
    JS: 'React',
    React: 'Node',
    Node: 'Express',
    Express: 'MongoDB',
    MongoDB: 'Full-Stack MERN',
    'Full-Stack MERN': 'DBMS',
    DBMS: 'OS',
    OS: 'CN',
    CN: 'OOP',
    OOP: 'HR',
    HR: 'Full-Stack MERN',
  };
  const nextDifficulty =
    overallScore >= 80 && difficulty !== 'Hard'
      ? difficulty === 'Easy'
        ? 'Medium'
        : 'Hard'
      : difficulty;

  const llmReport = await callLLMJson({
    systemPrompt:
      'You are a senior hiring panelist writing a constructive end-of-interview feedback report. Return strict JSON: { "summary": "...", "strongAreas": ["..."], "areasOfImprovement": ["..."], "nextInterviewReason": "..." }.',
    userPrompt: `Category: ${category}, Difficulty: ${difficulty}.
Scores -> Technical: ${avgTech}, Conceptual: ${avgConcept}, Communication: ${avgComm}, Overall: ${overallScore}.
Turns:\n${responses
      .map(
        (r, i) =>
          `Q${i + 1}: ${r.questionText}\nA${i + 1}: ${r.candidateAnswer}\nStrengths: ${(r.aiEvaluation?.strengths || []).join('; ')}\nGaps: ${(r.aiEvaluation?.gaps || []).join('; ')}`
      )
      .join('\n\n')}`,
  });

  const allStrengths = Array.from(
    new Set(responses.flatMap((r) => r.aiEvaluation?.strengths || []))
  ).slice(0, 4);
  const allGaps = Array.from(
    new Set(responses.flatMap((r) => r.aiEvaluation?.gaps || []))
  ).slice(0, 4);

  return {
    evaluationScores: {
      overallScore,
      technicalAccuracy: avgTech,
      conceptualUnderstanding: avgConcept,
      communicationQuality: avgComm,
    },
    feedbackReport: {
      summary:
        llmReport?.summary ||
        `Completed ${responses.length} interview turns in ${category} (${difficulty}) with an overall readiness score of ${overallScore}/100. ${
          overallScore >= 75
            ? 'You demonstrated solid core fundamentals and clear articulation.'
            : 'Focus on tightening technical precision, edge cases, and structured real-world examples.'
        }`,
      strongAreas:
        llmReport?.strongAreas?.length > 0
          ? llmReport.strongAreas
          : allStrengths.length > 0
          ? allStrengths
          : ['Maintained engagement throughout the interview.'],
      areasOfImprovement:
        llmReport?.areasOfImprovement?.length > 0
          ? llmReport.areasOfImprovement
          : allGaps.length > 0
          ? allGaps
          : ['Add more concrete production examples and complexity/trade-off discussions.'],
      suggestedRevisionTopics: suggestedTopics,
      recommendedNextInterview: {
        category: overallScore < 65 ? category : nextCategoryMap[category] || 'Full-Stack MERN',
        difficulty: nextDifficulty,
        reason:
          llmReport?.nextInterviewReason ||
          (overallScore < 65
            ? `Retake ${category} after revising the suggested topics to solidify core mastery.`
            : `Great progress in ${category}! Level up to ${nextCategoryMap[category] || 'Full-Stack MERN'} (${nextDifficulty}).`),
      },
    },
  };
}
