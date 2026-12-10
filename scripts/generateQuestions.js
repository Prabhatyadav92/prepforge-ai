import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from '../server/node_modules/dotenv/lib/main.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(ROOT_DIR, 'server', '.env') });
dotenv.config({ path: path.join(ROOT_DIR, '.env') });

export const SUBJECT_TARGETS = [
  {
    name: 'JavaScript',
    slug: 'javascript',
    targetCount: 250,
    topics: [
      'js-scope-hoisting',
      'js-closures-this',
      'js-async-event-loop',
      'js-prototypes-hof-es6',
      'js-debounce-throttle',
    ],
  },
  {
    name: 'React.js',
    slug: 'react',
    targetCount: 250,
    topics: [
      'react-components-hooks',
      'react-reconciliation-optimization',
      'react-router-redux-api',
    ],
  },
  {
    name: 'Node.js',
    slug: 'node',
    targetCount: 200,
    topics: ['node-architecture-event-loop', 'node-streams-esm-performance'],
  },
  {
    name: 'Express.js',
    slug: 'express',
    targetCount: 150,
    topics: ['express-routing-middleware', 'express-jwt-security-validation'],
  },
  {
    name: 'MongoDB',
    slug: 'mongodb',
    targetCount: 200,
    topics: ['mongodb-schema-mongoose', 'mongodb-indexing-aggregation-transactions'],
  },
  {
    name: 'DBMS',
    slug: 'dbms',
    targetCount: 250,
    topics: ['dbms-keys-normalization', 'dbms-acid-joins-indexing'],
  },
  {
    name: 'Operating Systems',
    slug: 'os',
    targetCount: 250,
    topics: ['os-processes-scheduling-sync', 'os-memory-paging-virtual'],
  },
  {
    name: 'Computer Networks',
    slug: 'cn',
    targetCount: 250,
    topics: ['cn-osi-tcp-udp-dns', 'cn-http-tls-websockets'],
  },
  {
    name: 'Object-Oriented Programming',
    slug: 'oop',
    targetCount: 200,
    topics: ['oop-pillars-polymorphism', 'oop-solid-principles'],
  },
];

const BATCH_SIZE = 25;
const MCQ_PER_BATCH = 15; // 60% of 25
const INTERVIEW_PER_BATCH = 10; // 40% of 25
const MAX_RETRIES = 3;
const VALID_KEYS = ['A', 'B', 'C', 'D'];
const VALID_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function validateAndNormalizeQuestion(raw, subjectCfg, fallbackTopicSlug) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Question entry must be an object');
  }

  const type = raw.type === 'Interview' ? 'Interview' : raw.type === 'MCQ' ? 'MCQ' : null;
  if (!type) throw new Error(`Invalid question type: ${raw.type}`);

  const difficulty = VALID_DIFFICULTIES.includes(raw.difficulty) ? raw.difficulty : 'Medium';
  const prompt = String(raw.prompt || '').trim();
  if (prompt.length < 10) throw new Error('Question prompt is too short');

  const topicSlug = subjectCfg.topics.includes(raw.topicSlug)
    ? raw.topicSlug
    : fallbackTopicSlug;

  const base = {
    type,
    subjectSlug: subjectCfg.slug,
    topicSlug,
    difficulty,
    prompt,
    codeSnippet: typeof raw.codeSnippet === 'string' ? raw.codeSnippet.trim() : '',
    commonMistakes: Array.isArray(raw.commonMistakes)
      ? raw.commonMistakes.map((m) => String(m).trim()).filter(Boolean)
      : raw.commonMistake
      ? [String(raw.commonMistake).trim()]
      : [],
    tags: Array.from(
      new Set([
        subjectCfg.slug,
        'llm-generated',
        ...(Array.isArray(raw.tags) ? raw.tags.map((t) => String(t).trim()).filter(Boolean) : []),
      ])
    ),
    isPublished: true,
  };

  if (type === 'MCQ') {
    if (!Array.isArray(raw.options) || raw.options.length !== 4) {
      throw new Error('MCQ must contain exactly 4 options');
    }

    const options = raw.options.map((opt, idx) => ({
      key: VALID_KEYS[idx],
      text: String(opt?.text ?? opt ?? '').trim(),
    }));
    if (options.some((o) => !o.text)) {
      throw new Error('All 4 MCQ options must have non-empty text');
    }

    const correctAnswers = (Array.isArray(raw.correctAnswers) ? raw.correctAnswers : [])
      .map((k) => String(k).trim().toUpperCase())
      .filter((k) => VALID_KEYS.includes(k));

    if (correctAnswers.length === 0) {
      throw new Error('MCQ must specify at least one valid correctAnswer (A-D)');
    }

    const questionFormat =
      correctAnswers.length > 1 || raw.questionFormat === 'multiple' ? 'multiple' : 'single';
    const explanation = String(raw.explanation || '').trim();
    if (!explanation) throw new Error('MCQ must include an explanation');

    return {
      ...base,
      questionFormat,
      options,
      correctAnswers: Array.from(new Set(correctAnswers)),
      explanation,
      sampleAnswer: '',
      keyPoints: [],
    };
  }

  // Interview Q&A
  const sampleAnswer = String(raw.sampleAnswer || raw.answer || '').trim();
  if (sampleAnswer.length < 15) {
    throw new Error('Interview Q&A must include a detailed sampleAnswer');
  }

  return {
    ...base,
    questionFormat: 'open',
    options: [],
    correctAnswers: [],
    sampleAnswer,
    keyPoints: Array.isArray(raw.keyPoints)
      ? raw.keyPoints.map((k) => String(k).trim()).filter(Boolean)
      : [],
    explanation: '',
  };
}

function buildBatchPrompt({ subjectCfg, topicSlug, batchIndex, existingPrompts }) {
  const avoidList = existingPrompts.slice(-15).map((p) => `- ${p}`).join('\n');
  return `Generate exactly ${BATCH_SIZE} unique technical interview questions for subject "${subjectCfg.name}" focusing on topic "${topicSlug}" (batch #${batchIndex + 1}).

STRICT SPLIT REQUIREMENT:
- Exactly ${MCQ_PER_BATCH} questions with "type": "MCQ" (mix of Easy/Medium/Hard, mix of single and multiple correct answers, 4 options keyed A, B, C, D, and clear explanation + commonMistakes).
- Exactly ${INTERVIEW_PER_BATCH} questions with "type": "Interview" (open-ended placement interview questions with detailed sampleAnswer, codeSnippet when relevant, keyPoints array, and commonMistakes array).

STRICT JSON OUTPUT FORMAT:
Return a single JSON object: { "questions": [ ...25 items... ] }
Each item MUST conform to:
{
  "type": "MCQ" | "Interview",
  "topicSlug": "${topicSlug}",
  "difficulty": "Easy" | "Medium" | "Hard",
  "questionFormat": "single" | "multiple" | "open",
  "prompt": "string",
  "codeSnippet": "string (optional, empty string if N/A)",
  "options": [{ "key": "A", "text": "..." }, { "key": "B", "text": "..." }, { "key": "C", "text": "..." }, { "key": "D", "text": "..." }], // ONLY for MCQ, [] for Interview
  "correctAnswers": ["A"], // ONLY for MCQ (1+ keys for single/multiple), [] for Interview
  "explanation": "string", // Required for MCQ
  "sampleAnswer": "string", // Required for Interview
  "keyPoints": ["string"], // Required for Interview
  "commonMistakes": ["string"],
  "tags": ["string"]
}

Do NOT repeat any of these existing prompts:
${avoidList || '(none yet)'}`;
}

async function callLLMWithRetry({ prompt, apiKey, provider, model, apiUrl }) {
  const systemPrompt =
    'You are a senior technical interviewer authoring strict JSON question banks for software engineering placements. Output ONLY valid JSON.';

  let lastError;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      let parsed;
      if (provider === 'gemini') {
        const endpoint =
          apiUrl ||
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemPrompt}\n\n${prompt}` }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.6 },
          }),
          signal: AbortSignal.timeout(90000),
        });
        if (!res.ok) {
          throw new Error(`Gemini HTTP ${res.status}: ${await res.text()}`);
        }
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        parsed = JSON.parse(text);
      } else {
        const endpoint =
          apiUrl ||
          (provider === 'groq'
            ? 'https://api.groq.com/openai/v1/chat/completions'
            : 'https://api.openai.com/v1/chat/completions');
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            temperature: 0.6,
            max_tokens: 8192,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: prompt },
            ],
          }),
          signal: AbortSignal.timeout(90000),
        });
        if (!res.ok) {
          throw new Error(`OpenAI HTTP ${res.status}: ${await res.text()}`);
        }
        const json = await res.json();
        const content = json?.choices?.[0]?.message?.content;
        parsed = JSON.parse(content);
      }

      if (!Array.isArray(parsed?.questions) || parsed.questions.length === 0) {
        throw new Error('LLM JSON missing non-empty questions array');
      }
      return parsed.questions;
    } catch (err) {
      lastError = err;
      const backoffMs = 1500 * 2 ** (attempt - 1);
      console.warn(`  [Retry ${attempt}/${MAX_RETRIES}] ${err.message}. Waiting ${backoffMs}ms...`);
      await sleep(backoffMs);
    }
  }
  throw lastError;
}

export async function runQuestionGeneration({
  subjectFilter = '',
  batchLimit = Infinity,
  rateLimitDelayMs = Number(process.env.RATE_LIMIT_DELAY_MS) || 1500,
  outputDir = path.join(ROOT_DIR, 'data', 'questions'),
  apiKey =
    process.env.LLM_API_KEY ||
    process.env.OPENAI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.GROQ_API_KEY ||
    '',
  provider =
    process.env.LLM_PROVIDER ||
    (process.env.GEMINI_API_KEY && !process.env.LLM_API_KEY
      ? 'gemini'
      : process.env.GROQ_API_KEY && !process.env.LLM_API_KEY
      ? 'groq'
      : 'openai'),
  model = process.env.LLM_MODEL || 'gpt-4o-mini',
  apiUrl = process.env.LLM_API_URL || '',
} = {}) {
  if (!apiKey) {
    throw new Error(
      'Missing LLM API key. Set LLM_API_KEY (or OPENAI_API_KEY / GEMINI_API_KEY / GROQ_API_KEY) in server/.env or .env before running.'
    );
  }

  // Auto-detect Groq or Gemini keys if LLM_PROVIDER was left at default 'openai'
  if (apiKey.startsWith('gsk_') && provider === 'openai') {
    provider = 'groq';
    if (model === 'gpt-4o-mini') model = 'openai/gpt-oss-120b';
  } else if (apiKey.startsWith('AIza') && provider === 'openai') {
    provider = 'gemini';
    if (model === 'gpt-4o-mini') model = 'gemini-2.0-flash';
  }

  await fs.mkdir(outputDir, { recursive: true });

  const targets = subjectFilter
    ? SUBJECT_TARGETS.filter((s) => s.slug === subjectFilter)
    : SUBJECT_TARGETS;

  if (targets.length === 0) {
    throw new Error(`Unknown subject slug: ${subjectFilter}`);
  }

  let totalGenerated = 0;

  for (const subjectCfg of targets) {
    const outFile = path.join(outputDir, `${subjectCfg.slug}.json`);
    let existing = [];
    try {
      const raw = await fs.readFile(outFile, 'utf8');
      existing = JSON.parse(raw);
      if (!Array.isArray(existing)) existing = [];
    } catch {
      existing = [];
    }

    const seenPrompts = new Set(existing.map((q) => q.prompt.toLowerCase()));
    let batchesRun = 0;

    console.log(
      `\n[${subjectCfg.name}] Existing: ${existing.length}/${subjectCfg.targetCount} questions`
    );

    while (existing.length < subjectCfg.targetCount && batchesRun < batchLimit) {
      const topicSlug = subjectCfg.topics[batchesRun % subjectCfg.topics.length];
      const prompt = buildBatchPrompt({
        subjectCfg,
        topicSlug,
        batchIndex: batchesRun,
        existingPrompts: existing.map((q) => q.prompt),
      });

      console.log(
        `  Generating batch #${batchesRun + 1} (${BATCH_SIZE} Qs: ${MCQ_PER_BATCH} MCQ / ${INTERVIEW_PER_BATCH} Interview) for topic "${topicSlug}"...`
      );

      const rawBatch = await callLLMWithRetry({
        prompt,
        apiKey,
        provider,
        model,
        apiUrl,
      });

      const validBatch = [];
      for (const item of rawBatch) {
        try {
          const normalized = validateAndNormalizeQuestion(item, subjectCfg, topicSlug);
          const key = normalized.prompt.toLowerCase();
          if (!seenPrompts.has(key)) {
            seenPrompts.add(key);
            validBatch.push(normalized);
          }
        } catch (valErr) {
          console.warn(`    Skipped invalid item: ${valErr.message}`);
        }
      }

      existing.push(...validBatch);
      await fs.writeFile(outFile, JSON.stringify(existing, null, 2), 'utf8');
      totalGenerated += validBatch.length;
      batchesRun += 1;

      console.log(
        `    Saved ${validBatch.length} valid questions -> ${path.relative(ROOT_DIR, outFile)} (Total: ${existing.length}/${subjectCfg.targetCount})`
      );

      if (existing.length < subjectCfg.targetCount && batchesRun < batchLimit) {
        await sleep(rateLimitDelayMs);
      }
    }
  }

  return { totalGenerated, outputDir };
}

// CLI entrypoint
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const subjectArg = args.find((a) => a.startsWith('--subject='))?.split('=')[1] || '';
  const limitArg = Number(args.find((a) => a.startsWith('--batch-limit='))?.split('=')[1]);
  const delayArg = Number(args.find((a) => a.startsWith('--delay='))?.split('=')[1]);

  runQuestionGeneration({
    subjectFilter: subjectArg,
    batchLimit: Number.isFinite(limitArg) && limitArg > 0 ? limitArg : Infinity,
    rateLimitDelayMs: Number.isFinite(delayArg) && delayArg >= 0 ? delayArg : undefined,
  })
    .then((res) => {
      console.log(`\nGeneration pipeline finished. Added ${res.totalGenerated} questions.`);
    })
    .catch((err) => {
      console.error(`\n[generateQuestions Error] ${err.message}`);
      process.exit(1);
    });
}
