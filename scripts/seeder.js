import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from '../server/node_modules/mongoose/index.js';
import dotenv from '../server/node_modules/dotenv/lib/main.js';
import Subject from '../server/src/models/Subject.js';
import Topic from '../server/src/models/Topic.js';
import Question from '../server/src/models/Question.js';
import User from '../server/src/models/User.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(ROOT_DIR, 'server', '.env') });
dotenv.config({ path: path.join(ROOT_DIR, '.env') });

const DEFAULT_DATA_DIR = path.join(ROOT_DIR, 'data', 'questions');
const INSERT_CHUNK_SIZE = 250;

export async function importQuestionsFromDir({
  dataDir = DEFAULT_DATA_DIR,
  mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/prepforge_ai',
  keepConnection = false,
} = {}) {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(mongoUri);
  }

  let files = [];
  try {
    const entries = await fs.readdir(dataDir);
    files = entries.filter((f) => f.endsWith('.json')).sort();
  } catch (err) {
    throw new Error(`Cannot read questions directory "${dataDir}": ${err.message}`);
  }

  if (files.length === 0) {
    console.log(`No .json files found in ${dataDir}. Nothing to import.`);
    if (!keepConnection) await mongoose.disconnect();
    return { filesProcessed: 0, insertedCount: 0 };
  }

  const [subjects, topics, admin, existingPrompts] = await Promise.all([
    Subject.find().select('_id slug').lean(),
    Topic.find().select('_id slug subject').lean(),
    User.findOne({ role: 'admin' }).select('_id').lean(),
    Question.find().select('prompt').lean(),
  ]);

  const seenPrompts = new Set(existingPrompts.map((q) => String(q.prompt).toLowerCase()));

  const subjectBySlug = new Map(subjects.map((s) => [s.slug, s._id]));
  const topicBySlug = new Map(topics.map((t) => [t.slug, t]));
  const firstTopicBySubject = new Map();
  topics.forEach((t) => {
    const subKey = String(t.subject);
    if (!firstTopicBySubject.has(subKey)) {
      firstTopicBySubject.set(subKey, t._id);
    }
  });

  let totalInserted = 0;

  for (const file of files) {
    const fullPath = path.join(dataDir, file);
    const raw = await fs.readFile(fullPath, 'utf8');
    const items = JSON.parse(raw);
    if (!Array.isArray(items) || items.length === 0) continue;

    const docs = [];
    for (const q of items) {
      const subjectId = q.subject || subjectBySlug.get(q.subjectSlug);
      if (!subjectId) continue;

      const topicDoc = q.topic ? { _id: q.topic } : topicBySlug.get(q.topicSlug);
      const topicId = topicDoc?._id || firstTopicBySubject.get(String(subjectId));
      if (!topicId) continue;

      const promptKey = String(q.prompt || '').trim().toLowerCase();
      if (!promptKey || seenPrompts.has(promptKey)) continue;
      seenPrompts.add(promptKey);

      docs.push({
        type: q.type,
        subject: subjectId,
        topic: topicId,
        difficulty: q.difficulty || 'Medium',
        questionFormat: q.questionFormat || (q.type === 'Interview' ? 'open' : 'single'),
        prompt: q.prompt,
        codeSnippet: q.codeSnippet || '',
        options: q.options || [],
        correctAnswers: q.correctAnswers || [],
        sampleAnswer: q.sampleAnswer || '',
        keyPoints: q.keyPoints || [],
        explanation: q.explanation || '',
        commonMistakes: q.commonMistakes || [],
        tags: Array.from(new Set([...(q.tags || []), 'llm-generated'])),
        isPublished: q.isPublished !== false,
        createdBy: admin?._id,
      });
    }

    for (let i = 0; i < docs.length; i += INSERT_CHUNK_SIZE) {
      const batch = docs.slice(i, i + INSERT_CHUNK_SIZE);
      try {
        const inserted = await Question.insertMany(batch, { ordered: false });
        totalInserted += inserted.length;
      } catch (err) {
        // Handle partial batch success when ordered: false hits duplicate index errors
        if (Array.isArray(err.insertedDocs)) {
          totalInserted += err.insertedDocs.length;
        } else if (err.result?.nInserted) {
          totalInserted += err.result.nInserted;
        } else {
          throw err;
        }
      }
    }

    console.log(`Imported batch from ${file} (${docs.length} prepared)`);
  }

  console.log(`Seeder --import complete: ${totalInserted} questions inserted across ${files.length} files.`);
  if (!keepConnection) await mongoose.disconnect();
  return { filesProcessed: files.length, insertedCount: totalInserted };
}

export async function deleteGeneratedQuestions({
  deleteAll = false,
  tag = 'llm-generated',
  mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/prepforge_ai',
  keepConnection = false,
} = {}) {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(mongoUri);
  }

  const filter = deleteAll ? {} : { tags: tag };
  const res = await Question.deleteMany(filter);

  console.log(
    `Seeder --delete complete: removed ${res.deletedCount} ${deleteAll ? 'total' : 'pipeline-generated'} questions.`
  );
  if (!keepConnection) await mongoose.disconnect();
  return { deletedCount: res.deletedCount };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const isImport = args.includes('--import');
  const isDelete = args.includes('--delete');
  const deleteAll = args.includes('--all');
  const dirArg = args.find((a) => a.startsWith('--dir='))?.split('=')[1];

  if (!isImport && !isDelete) {
    console.error('Usage: node scripts/seeder.js --import | --delete [--all] [--dir=path]');
    process.exit(1);
  }

  const run = isDelete
    ? deleteGeneratedQuestions({ deleteAll })
    : importQuestionsFromDir({ dataDir: dirArg || DEFAULT_DATA_DIR });

  run.catch(async (err) => {
    console.error(`[Seeder Error] ${err.message}`);
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
    process.exit(1);
  });
}
