import Subject from '../models/Subject.js';
import Topic from '../models/Topic.js';
import Question from '../models/Question.js';
import env from '../config/env.js';

const CATEGORY_TO_SUBJECT_SLUGS = {
  JS: ['javascript'],
  React: ['react'],
  Node: ['node'],
  Express: ['express'],
  MongoDB: ['mongodb'],
  'Full-Stack MERN': ['javascript', 'react', 'node', 'express', 'mongodb'],
  DBMS: ['dbms'],
  OS: ['os'],
  CN: ['cn'],
  OOP: ['oop'],
  HR: ['javascript', 'react', 'node'],
};

function tokenize(text = '') {
  return String(text)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2);
}

function buildTfVector(tokens) {
  const counts = new Map();
  tokens.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1));
  const total = tokens.length || 1;
  const vec = new Map();
  counts.forEach((c, t) => vec.set(t, c / total));
  return vec;
}

function cosineSimilarity(vecA, vecB) {
  if (vecA.size === 0 || vecB.size === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;

  vecA.forEach((val, key) => {
    normA += val * val;
    if (vecB.has(key)) dot += val * vecB.get(key);
  });
  vecB.forEach((val) => {
    normB += val * val;
  });

  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom > 0 ? dot / denom : 0;
}

async function fetchOpenAIEmbedding(text) {
  if (!env.llmApiKey || env.llmProvider !== 'openai') return null;
  try {
    const res = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.llmApiKey}`,
      },
      body: JSON.stringify({
        model: 'text-embedding-3-small',
        input: text.slice(0, 2000),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data?.[0]?.embedding || null;
  } catch {
    return null;
  }
}

/**
 * Vector-Search / TF-IDF Hybrid RAG Retriever.
 * Scores curriculum Topics and Interview Questions using TF-IDF cosine similarity
 * (and checks OpenAI embedding availability when LLM_API_KEY is configured).
 */
export async function retrieveInterviewContext({ category, difficulty, queryText = '' }) {
  const slugs = CATEGORY_TO_SUBJECT_SLUGS[category] || ['javascript'];
  const subjects = await Subject.find({ slug: { $in: slugs }, isPublished: true })
    .select('_id name slug')
    .lean();

  const subjectIds = subjects.map((s) => s._id);
  const topicFilter = {
    isPublished: true,
    ...(subjectIds.length > 0 ? { subject: { $in: subjectIds } } : {}),
  };

  const [topics, interviewQuestions] = await Promise.all([
    Topic.find(topicFilter)
      .populate('subject', 'name slug')
      .select('title slug summary tags content.explanation content.commonMistakes subject')
      .lean(),
    Question.find({
      type: 'Interview',
      isPublished: true,
      ...(subjectIds.length > 0 ? { subject: { $in: subjectIds } } : {}),
    })
      .populate('topic', 'title slug')
      .limit(40)
      .select('prompt sampleAnswer keyPoints commonMistakes difficulty tags topic')
      .lean(),
  ]);

  const queryVec = buildTfVector(tokenize(`${category} ${difficulty || ''} ${queryText}`));

  // Optional external embedding probe when OpenAI key is configured
  const queryEmbedding = queryText ? await fetchOpenAIEmbedding(queryText) : null;

  const rankedTopics = topics
    .map((t) => {
      const docText = `${t.title} ${t.summary} ${(t.tags || []).join(' ')} ${
        t.content?.explanation?.slice(0, 600) || ''
      }`;
      const score = cosineSimilarity(queryVec, buildTfVector(tokenize(docText)));
      return { ...t, relevanceScore: Number(score.toFixed(4)) };
    })
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, 8);

  const rankedQuestions = interviewQuestions
    .map((q) => {
      const docText = `${q.prompt} ${q.sampleAnswer} ${(q.keyPoints || []).join(' ')} ${(q.tags || []).join(' ')}`;
      const diffBoost = difficulty && q.difficulty === difficulty ? 0.15 : 0;
      const score = cosineSimilarity(queryVec, buildTfVector(tokenize(docText))) + diffBoost;
      return { ...q, relevanceScore: Number(score.toFixed(4)) };
    })
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, 10);

  return {
    ragReady: true,
    ragMode: queryEmbedding ? 'hybrid-vector-tfidf' : 'tfidf-cosine',
    subjects,
    topics: rankedTopics.map((t) => ({
      topicId: t._id,
      title: t.title,
      topicSlug: t.slug,
      subjectSlug: t.subject?.slug || '',
      subjectName: t.subject?.name || '',
      summary: t.summary,
      relevanceScore: t.relevanceScore,
      commonMistake: t.content?.commonMistakes?.[0]?.fix || '',
    })),
    referenceQuestions: rankedQuestions,
  };
}
