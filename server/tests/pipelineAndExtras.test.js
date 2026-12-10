import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import Question from '../src/models/Question.js';
import { retrieveInterviewContext } from '../src/services/retrieverService.js';
import {
  SUBJECT_TARGETS,
  runQuestionGeneration,
} from '../../scripts/generateQuestions.js';
import {
  deleteGeneratedQuestions,
  importQuestionsFromDir,
} from '../../scripts/seeder.js';

let server;
let baseUrl;
let studentToken;

test.before(async () => {
  await connectDB();
  server = app.listen(0);
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;

  const loginRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'student@prepforge.ai', password: 'Student@1234' }),
  }).then((r) => r.json());
  studentToken = loginRes.data.token;
});

test.after(async () => {
  if (server) server.close();
  await mongoose.disconnect();
});

test('Question generation targets sum to exactly 2,000 across 9 subjects', () => {
  const total = SUBJECT_TARGETS.reduce((sum, s) => sum + s.targetCount, 0);
  assert.equal(SUBJECT_TARGETS.length, 9);
  assert.equal(total, 2000);
});

test('generateQuestions.js retries on 429, validates 60/40 batch of 25, and seeder imports & deletes cleanly', async () => {
  let callCount = 0;
  const mockLlm = http.createServer((_req, res) => {
    callCount += 1;
    if (callCount === 1) {
      res.writeHead(429, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Rate limit test retry' }));
      return;
    }

    const batch = [];
    for (let i = 0; i < 15; i += 1) {
      batch.push({
        type: 'MCQ',
        topicSlug: 'js-scope-hoisting',
        difficulty: i % 3 === 0 ? 'Easy' : i % 3 === 1 ? 'Medium' : 'Hard',
        questionFormat: i % 5 === 0 ? 'multiple' : 'single',
        prompt: `Generated Pipeline Test MCQ #${i + 1}: Explain JS hoisting behavior case ${i}?`,
        codeSnippet: '',
        options: [
          { key: 'A', text: 'Option A' },
          { key: 'B', text: 'Option B' },
          { key: 'C', text: 'Option C' },
          { key: 'D', text: 'Option D' },
        ],
        correctAnswers: i % 5 === 0 ? ['A', 'C'] : ['B'],
        explanation: 'Verified explanation for generated MCQ.',
        commonMistakes: ['Confusing var and let'],
        tags: ['pipeline-test'],
      });
    }
    for (let j = 0; j < 10; j += 1) {
      batch.push({
        type: 'Interview',
        topicSlug: 'js-scope-hoisting',
        difficulty: j % 2 === 0 ? 'Medium' : 'Hard',
        questionFormat: 'open',
        prompt: `Generated Pipeline Test Interview Q#${j + 1}: Discuss closure memory behavior case ${j}.`,
        codeSnippet: 'function outer() { const x = 1; return () => x; }',
        sampleAnswer: 'Closures retain lexical references to outer variables until no longer reachable.',
        keyPoints: ['Lexical environment', 'Garbage collection reachability'],
        commonMistakes: ['Saying closures copy values by value'],
        tags: ['pipeline-test'],
      });
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        choices: [{ message: { content: JSON.stringify({ questions: batch }) } }],
      })
    );
  });

  await new Promise((r) => mockLlm.listen(0, '127.0.0.1', r));
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'prepforge-qgen-'));

  try {
    const genRes = await runQuestionGeneration({
      subjectFilter: 'javascript',
      batchLimit: 1,
      rateLimitDelayMs: 10,
      outputDir: tmpDir,
      apiKey: 'test-mock-key',
      provider: 'openai',
      model: 'gpt-4o-mini',
      apiUrl: `http://127.0.0.1:${mockLlm.address().port}`,
    });

    assert.equal(callCount, 2); // 1 retry + 1 success
    assert.equal(genRes.totalGenerated, 25);

    const written = JSON.parse(
      await fs.readFile(path.join(tmpDir, 'javascript.json'), 'utf8')
    );
    assert.equal(written.length, 25);
    assert.equal(written.filter((q) => q.type === 'MCQ').length, 15);
    assert.equal(written.filter((q) => q.type === 'Interview').length, 10);

    // Import into MongoDB using seeder.js
    const beforeCount = await Question.countDocuments({ tags: 'llm-generated' });
    const imp = await importQuestionsFromDir({ dataDir: tmpDir, keepConnection: true });
    assert.equal(imp.insertedCount, 25);

    const afterImport = await Question.countDocuments({ tags: 'llm-generated' });
    assert.equal(afterImport, beforeCount + 25);

    // Clean up only the test-scoped pipeline questions via --delete handler
    const del = await deleteGeneratedQuestions({ tag: 'pipeline-test', keepConnection: true });
    assert.ok(del.deletedCount >= 25);
  } finally {
    mockLlm.close();
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

test('Campus Leaderboard returns ranked students and currentUserRank', async () => {
  const res = await fetch(`${baseUrl}/leaderboard`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.success, true);
  assert.ok(Array.isArray(body.data.entries) && body.data.entries.length >= 1);
  assert.ok(body.data.currentUserRank && body.data.currentUserRank.rank >= 1);
});

test('Resume ATS Analyzer scores resume and identifies matched & missing skills', async () => {
  const res = await fetch(`${baseUrl}/resume/analyze`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${studentToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      targetRole: 'MERN Stack Developer',
      resumeText:
        'Built full-stack React, Node.js, Express, and MongoDB applications with JWT authentication and REST APIs reducing latency by 30% on github.com/demo.',
      jobDescription:
        'Seeking MERN Stack Developer skilled in JavaScript, React, Node.js, Express, MongoDB, Docker, and Redux.',
    }),
  });
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.ok(body.data.report.atsScore >= 40);
  const matchedLower = body.data.report.matchedSkills.map((s) => s.toLowerCase());
  const missingLower = body.data.report.missingSkills.map((s) => s.toLowerCase());
  assert.ok(matchedLower.some((s) => s.includes('react')));
  assert.ok(missingLower.some((s) => s.includes('docker')));
});

test('Hybrid TF-IDF RAG retriever ranks relevant topics with relevanceScore', async () => {
  const ctx = await retrieveInterviewContext({
    category: 'JS',
    difficulty: 'Intermediate',
    queryText: 'closures and event loop microtasks',
  });
  assert.equal(ctx.ragReady, true);
  assert.ok(ctx.topics.length > 0);
  assert.ok(typeof ctx.topics[0].relevanceScore === 'number');
});
