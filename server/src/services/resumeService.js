import env from '../config/env.js';
import Topic from '../models/Topic.js';

const ROLE_SKILL_BENCHMARKS = {
  'MERN Stack Developer': [
    'javascript', 'react', 'node.js', 'express', 'mongodb', 'mongoose', 'jwt',
    'rest api', 'redux', 'tailwind', 'git', 'docker', 'html', 'css', 'dbms',
  ],
  'Frontend Developer': [
    'javascript', 'react', 'typescript', 'html', 'css', 'tailwind', 'redux',
    'webpack', 'vite', 'accessibility', 'rest api', 'git', 'performance', 'testing',
  ],
  'Backend Developer': [
    'node.js', 'express', 'mongodb', 'sql', 'dbms', 'redis', 'jwt', 'rest api',
    'docker', 'microservices', 'indexing', 'os', 'networking', 'git',
  ],
  'Software Engineer': [
    'data structures', 'algorithms', 'oop', 'dbms', 'operating systems',
    'computer networks', 'javascript', 'python', 'java', 'c++', 'sql', 'git', 'docker',
  ],
};

function extractKeywordsFromJD(jdText = '', targetRole = 'MERN Stack Developer') {
  const lowerJD = jdText.toLowerCase();
  const baseBench = ROLE_SKILL_BENCHMARKS[targetRole] || ROLE_SKILL_BENCHMARKS['MERN Stack Developer'];
  const extraCatalog = [
    'socket.io', 'graphql', 'aws', 'ci/cd', 'jest', 'vitest', 'nginx', 'linux',
    'next.js', 'postgresql', 'mysql', 'system design', 'dsa', 'dynamic programming',
  ];

  const pool = Array.from(new Set([...baseBench, ...extraCatalog]));
  if (jdText.trim().length < 20) {
    return baseBench;
  }

  const fromJD = pool.filter((kw) => lowerJD.includes(kw.replace('.js', '')));
  return fromJD.length >= 4 ? fromJD : baseBench;
}

async function analyzeWithLLM({ resumeText, jobDescription, targetRole }) {
  if (!env.llmApiKey) return null;
  try {
    const prompt = `Analyze this candidate resume for "${targetRole}" against the Job Description.
Return strict JSON:
{
  "atsScore": 0-100,
  "summary": "2-sentence assessment",
  "matchedSkills": ["..."],
  "missingSkills": ["..."],
  "bulletImprovements": ["3 concrete rewrite tips with quantifiable metrics"],
  "sectionChecklist": [{ "section": "Projects|Skills|Experience|Metrics", "status": "strong|needs_work", "note": "..." }]
}
Resume:\n${resumeText.slice(0, 3500)}\n\nJD:\n${(jobDescription || targetRole).slice(0, 2000)}`;

    const isGroq = env.llmProvider === 'groq' || env.llmApiKey.startsWith('gsk_');
    if (env.llmProvider === 'openai' || isGroq) {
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
          temperature: 0.3,
          response_format: { type: 'json_object' },
          messages: [{ role: 'user', content: prompt }],
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) return null;
      const json = await res.json();
      return JSON.parse(json?.choices?.[0]?.message?.content || 'null');
    }
    return null;
  } catch {
    return null;
  }
}

export async function analyzeResume({ resumeText, jobDescription = '', targetRole = 'MERN Stack Developer' }) {
  const lowerResume = resumeText.toLowerCase();
  const requiredKeywords = extractKeywordsFromJD(jobDescription, targetRole);

  const matchedSkills = [];
  const missingSkills = [];

  requiredKeywords.forEach((kw) => {
    const normalized = kw.replace('.js', '');
    if (lowerResume.includes(kw) || lowerResume.includes(normalized)) {
      matchedSkills.push(kw);
    } else {
      missingSkills.push(kw);
    }
  });

  const hasMetrics = /\d+%|\d+x|\d+\+|\d+ms|\d+ users/i.test(resumeText);
  const hasActionVerbs = /(built|designed|architected|optimized|implemented|deployed|reduced|improved|scaled)/i.test(
    resumeText
  );
  const hasLinks = /(github\.com|linkedin\.com|vercel|netlify|render|http)/i.test(resumeText);

  const keywordRatio = requiredKeywords.length
    ? (matchedSkills.length / requiredKeywords.length) * 70
    : 45;
  const qualityBonus = (hasMetrics ? 12 : 0) + (hasActionVerbs ? 10 : 0) + (hasLinks ? 8 : 0);
  const localScore = Math.max(15, Math.min(100, Math.round(keywordRatio + qualityBonus)));

  const llmAnalysis = await analyzeWithLLM({ resumeText, jobDescription, targetRole });

  // Recommend PrepForge learning topics matching missing skills
  const missingRegex = missingSkills.length
    ? new RegExp(missingSkills.slice(0, 6).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'i')
    : null;

  const recommendedTopics = missingRegex
    ? await Topic.find({
        isPublished: true,
        $or: [{ title: missingRegex }, { tags: missingRegex }],
      })
        .populate('subject', 'name slug')
        .limit(4)
        .select('title slug subject')
        .lean()
    : [];

  const bulletImprovements = llmAnalysis?.bulletImprovements || [
    hasMetrics
      ? 'Good use of numbers—ensure every project bullet highlights latency, accuracy, or scale impact.'
      : 'Add quantifiable metrics to project bullets (e.g., "Reduced API latency by 35% using MongoDB compound indexes").',
    hasActionVerbs
      ? 'Strong action verbs detected; pair them with architectural trade-offs (e.g., JWT vs Sessions, Redis caching).'
      : 'Start bullets with strong engineering verbs like Architected, Implemented, Optimized, or Automated.',
    missingSkills.length > 0
      ? `Incorporate missing role keywords naturally where applicable: ${missingSkills.slice(0, 5).join(', ')}.`
      : 'Ensure your GitHub live demo links and test coverage metrics are visible near the top.',
  ];

  return {
    atsScore: llmAnalysis?.atsScore ?? localScore,
    targetRole,
    summary:
      llmAnalysis?.summary ||
      `Matched ${matchedSkills.length} of ${requiredKeywords.length} core ${targetRole} ATS keywords. ${
        localScore >= 75
          ? 'Strong alignment—fine-tune measurable impact metrics before applying.'
          : 'Address missing technical keywords and quantify project outcomes to clear campus ATS filters.'
      }`,
    matchedSkills: llmAnalysis?.matchedSkills || matchedSkills,
    missingSkills: llmAnalysis?.missingSkills || missingSkills,
    bulletImprovements,
    sectionChecklist: llmAnalysis?.sectionChecklist || [
      {
        section: 'Technical Skills',
        status: matchedSkills.length >= Math.ceil(requiredKeywords.length * 0.6) ? 'strong' : 'needs_work',
        note: `${matchedSkills.length}/${requiredKeywords.length} target keywords present`,
      },
      {
        section: 'Quantified Impact',
        status: hasMetrics ? 'strong' : 'needs_work',
        note: hasMetrics ? 'Measurable metrics detected' : 'Add %, latency, or scale numbers',
      },
      {
        section: 'Portfolio & Links',
        status: hasLinks ? 'strong' : 'needs_work',
        note: hasLinks ? 'GitHub/Live links detected' : 'Include GitHub & live deployment URLs',
      },
    ],
    recommendedTopics: recommendedTopics.map((t) => ({
      title: t.title,
      subjectName: t.subject?.name,
      path: `/learn/${t.subject?.slug}/${t.slug}`,
    })),
  };
}
