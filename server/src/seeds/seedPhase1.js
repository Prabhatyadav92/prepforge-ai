import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import UserProgress from '../models/UserProgress.js';
import DailyGoal from '../models/DailyGoal.js';
import Activity from '../models/Activity.js';
import { formatDateKey } from '../services/progressService.js';

function daysAgo(n) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return formatDateKey(d);
}

async function seedPhase1() {
  await connectDB();

  let admin = await User.findOne({ email: 'admin@prepforge.ai' });
  if (!admin) {
    admin = await User.create({
      fullName: 'PrepForge Admin',
      email: 'admin@prepforge.ai',
      passwordHash: 'Admin@1234',
      role: 'admin',
      collegeName: 'PrepForge Institute',
      graduationYear: 2024,
      targetRole: 'Software Engineer',
      experienceLevel: '1-2 Years',
      skills: ['Node.js', 'MongoDB', 'System Design'],
    });
  }

  let student = await User.findOne({ email: 'student@prepforge.ai' });
  if (!student) {
    student = await User.create({
      fullName: 'Aarav Sharma',
      email: 'student@prepforge.ai',
      passwordHash: 'Student@1234',
      role: 'student',
      collegeName: 'National Institute of Technology',
      graduationYear: 2026,
      targetRole: 'MERN Stack Developer',
      experienceLevel: 'Student',
      bio: 'Final-year CS undergrad preparing for campus placements and full-stack MERN developer roles.',
      skills: ['JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'DBMS'],
    });
  }

  await UserProgress.findOneAndUpdate(
    { user: student._id },
    {
      $set: {
        preparationScore: 74,
        totalQuestionsAttempted: 145,
        totalCorrectAnswers: 112,
        codingProblemsSolved: 18,
        interviewSessionsCompleted: 4,
        currentStreak: 6,
        longestStreak: 11,
        lastActiveDate: daysAgo(0),
        weakAreas: [
          {
            topicTitle: 'MongoDB Aggregation & Indexing',
            subjectName: 'MongoDB',
            accuracy: 52,
            attempts: 14,
          },
          {
            topicTitle: 'Deadlocks & Semaphores',
            subjectName: 'Operating Systems',
            accuracy: 58,
            attempts: 12,
          },
          {
            topicTitle: 'JavaScript Closures & Event Loop',
            subjectName: 'JavaScript',
            accuracy: 64,
            attempts: 18,
          },
        ],
      },
    },
    { upsert: true, new: true }
  );

  await DailyGoal.findOneAndUpdate(
    { user: student._id, date: daysAgo(0) },
    {
      $set: {
        targets: {
          questionsTarget: 15,
          codingTarget: 2,
          revisionTarget: 2,
          interviewTarget: 1,
        },
        progress: {
          questionsDone: 10,
          codingDone: 1,
          revisionDone: 1,
          interviewDone: 0,
        },
        recommendedTasks: [
          {
            id: 'task-mcq',
            kind: 'mcq',
            title: 'Solve 15 MERN & CS MCQs',
            subtitle: '10/15 completed today',
            targetPath: '/quizzes',
            completed: false,
          },
          {
            id: 'task-coding',
            kind: 'coding',
            title: 'Complete 2 Coding Challenges',
            subtitle: '1/2 solved today (Arrays & Strings)',
            targetPath: '/coding',
            completed: false,
          },
          {
            id: 'task-revision',
            kind: 'revision',
            title: 'Revise 2 Core Topics',
            subtitle: 'Focus on MongoDB Indexing & OS Deadlocks',
            targetPath: '/learn',
            completed: false,
          },
          {
            id: 'task-interview',
            kind: 'interview',
            title: 'Take 1 AI Mock Interview',
            subtitle: 'Suggested: React & Node.js Medium',
            targetPath: '/interviews',
            completed: false,
          },
        ],
      },
    },
    { upsert: true, new: true }
  );

  const existingCount = await Activity.countDocuments({ user: student._id });
  if (existingCount === 0) {
    const sampleActivities = [
      {
        user: student._id,
        date: daysAgo(6),
        type: 'QUIZ_COMPLETED',
        title: 'JavaScript Async & Promises Quiz',
        description: 'Scored 8/10 (80% accuracy)',
        points: 25,
        metadata: { questionsCount: 10, accuracy: 80 },
      },
      {
        user: student._id,
        date: daysAgo(5),
        type: 'CODING_SOLVED',
        title: 'Solved: Two Sum & Valid Parentheses',
        description: 'Passed all test cases in JavaScript',
        points: 30,
        metadata: { difficulty: 'Easy' },
      },
      {
        user: student._id,
        date: daysAgo(4),
        type: 'TOPIC_COMPLETED',
        title: 'Completed: Express Middleware & Error Handling',
        description: 'MERN Stack module',
        points: 15,
      },
      {
        user: student._id,
        date: daysAgo(3),
        type: 'INTERVIEW_COMPLETED',
        title: 'AI Mock Interview: JavaScript & React',
        description: 'Overall evaluation score: 78/100',
        points: 40,
      },
      {
        user: student._id,
        date: daysAgo(2),
        type: 'QUIZ_COMPLETED',
        title: 'DBMS Normalization & SQL Joins Mock',
        description: 'Scored 16/20 (80% accuracy)',
        points: 35,
        metadata: { questionsCount: 20, accuracy: 80 },
      },
      {
        user: student._id,
        date: daysAgo(1),
        type: 'CODING_SOLVED',
        title: 'Solved: Merge Intervals',
        description: 'Passed 14/14 test cases in 52ms',
        points: 35,
        metadata: { difficulty: 'Medium' },
      },
      {
        user: student._id,
        date: daysAgo(0),
        type: 'QUIZ_COMPLETED',
        title: 'React Hooks & Virtual DOM Practice',
        description: 'Scored 8/10 (80% accuracy)',
        points: 25,
        metadata: { questionsCount: 10, accuracy: 80 },
      },
      {
        user: student._id,
        date: daysAgo(0),
        type: 'TOPIC_COMPLETED',
        title: 'Completed: MongoDB Schema Design & Population',
        description: 'MERN Stack module',
        points: 20,
      },
    ];
    await Activity.insertMany(sampleActivities);
  }

  console.log('Phase 1 seed completed:');
  console.log('  Student -> student@prepforge.ai / Student@1234');
  console.log('  Admin   -> admin@prepforge.ai   / Admin@1234');
  await mongoose.disconnect();
}

seedPhase1().catch(async (err) => {
  console.error('Seed error:', err);
  await mongoose.disconnect();
  process.exit(1);
});
