import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import env from '../src/config/env.js';

let server;
let baseUrl;
let studentToken;
let adminToken;

test.before(async () => {
  await connectDB();
  server = app.listen(0);
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;

  const [studentLogin, adminLogin] = await Promise.all([
    fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@prepforge.ai', password: 'Student@1234' }),
    }).then((r) => r.json()),
    fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@prepforge.ai', password: 'Admin@1234' }),
    }).then((r) => r.json()),
  ]);

  studentToken = studentLogin.data.token;
  adminToken = adminLogin.data.token;
});

test.after(async () => {
  if (server) server.close();
  await mongoose.disconnect();
});

test('Health check returns 200', async () => {
  const res = await fetch(`${baseUrl}/health`);
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.success, true);
});

test('RBAC blocks unauthenticated and student access to admin endpoints', async () => {
  const noAuth = await fetch(`${baseUrl}/admin/stats`);
  assert.equal(noAuth.status, 401);

  const studentAttempt = await fetch(`${baseUrl}/admin/stats`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert.equal(studentAttempt.status, 403);

  const adminRes = await fetch(`${baseUrl}/admin/stats`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const adminBody = await adminRes.json();
  assert.equal(adminRes.status, 200);
  assert.ok(adminBody.data.kpis.totalCodingProblems >= 315);
  assert.ok(adminBody.data.kpis.totalInterviewQs >= 70);
});

test('Learning catalog & Q&A bank return seeded MERN and CS modules', async () => {
  const subs = await fetch(`${baseUrl}/subjects`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  }).then((r) => r.json());
  assert.equal(subs.data.subjects.length, 9);

  const qa = await fetch(`${baseUrl}/questions/bank?type=Interview&limit=20`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  }).then((r) => r.json());
  assert.equal(qa.success, true);
  assert.ok(qa.data.pagination.total >= 70);
});

test('Coding catalog has 315 problems with >= 5 test cases each and hides hidden cases', async () => {
  const list = await fetch(`${baseUrl}/coding/problems?page=1&limit=25`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  }).then((r) => r.json());
  assert.equal(list.data.pagination.total, 315);

  const detail = await fetch(`${baseUrl}/coding/problems/two-sum`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  }).then((r) => r.json());
  assert.ok(detail.data.problem.totalTestCases >= 5);
  assert.equal(detail.data.problem.visibleTestCases.length, 2);
});

test('Sandboxed execution runs and grades Two Sum via external sandbox runner', async () => {
  // Check if sandbox runner is reachable; skip live execution assertion only if offline
  let sandboxUp = false;
  try {
    const ping = await fetch(`${env.sandboxApiUrl.replace(/\/$/, '')}/health`);
    sandboxUp = ping.ok;
  } catch {
    sandboxUp = false;
  }

  if (!sandboxUp) return;

  const runRes = await fetch(`${baseUrl}/coding/problems/two-sum/run`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${studentToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      language: 'javascript',
      code: 'function twoSum(nums, target) { const m = new Map(); for (let i = 0; i < nums.length; i++) { const d = target - nums[i]; if (m.has(d)) return [m.get(d), i]; m.set(nums[i], i); } return []; }',
    }),
  }).then((r) => r.json());

  assert.equal(runRes.success, true);
  assert.equal(runRes.data.result.status, 'Accepted');
  assert.equal(runRes.data.result.passedCount, 2);
});
