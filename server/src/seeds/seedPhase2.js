import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Subject from '../models/Subject.js';
import Topic from '../models/Topic.js';
import Question from '../models/Question.js';
import User from '../models/User.js';
import UserProgress from '../models/UserProgress.js';
import { MERN_SUBJECTS, MERN_TOPICS } from './mernTopics.seed.js';
import { CS_SUBJECTS, CS_TOPICS } from './csTopics.seed.js';

const ALL_SUBJECTS = [...MERN_SUBJECTS, ...CS_SUBJECTS];
const ALL_TOPICS = [...MERN_TOPICS, ...CS_TOPICS];

async function seedPhase2() {
  await connectDB();

  const admin = await User.findOne({ role: 'admin' }).select('_id').lean();
  const subjectMap = new Map();

  for (const subData of ALL_SUBJECTS) {
    const subject = await Subject.findOneAndUpdate(
      { slug: subData.slug },
      { $set: { ...subData, isPublished: true } },
      { upsert: true, new: true }
    );
    subjectMap.set(subData.slug, subject);
  }

  let topicCount = 0;
  let questionCount = 0;
  const seededTopicIds = [];

  for (const item of ALL_TOPICS) {
    const subject = subjectMap.get(item.subjectSlug);
    if (!subject) continue;

    const topicDoc = await Topic.findOneAndUpdate(
      { subject: subject._id, slug: item.slug },
      {
        $set: {
          subject: subject._id,
          title: item.title,
          slug: item.slug,
          order: item.order,
          difficulty: item.difficulty,
          estimatedMinutes: item.estimatedMinutes,
          summary: item.summary,
          content: item.content,
          tags: item.tags,
          isPublished: true,
        },
      },
      { upsert: true, new: true }
    );
    topicCount += 1;
    seededTopicIds.push(topicDoc._id);

    // Replace seeded questions for this topic cleanly to stay idempotent
    const mcqs = (item.mcqs || []).map((q) => ({
      type: 'MCQ',
      subject: subject._id,
      topic: topicDoc._id,
      difficulty: q.difficulty || 'Medium',
      questionFormat: q.questionFormat || 'single',
      prompt: q.prompt,
      codeSnippet: q.codeSnippet || '',
      options: q.options || [],
      correctAnswers: q.correctAnswers || [],
      explanation: q.explanation || '',
      commonMistakes: q.commonMistakes || [],
      tags: item.tags || [],
      isPublished: true,
      createdBy: admin?._id,
    }));

    const interviews = (item.interviewQuestions || []).map((q) => ({
      type: 'Interview',
      subject: subject._id,
      topic: topicDoc._id,
      difficulty: q.difficulty || 'Medium',
      questionFormat: 'open',
      prompt: q.prompt,
      sampleAnswer: q.sampleAnswer || '',
      keyPoints: q.keyPoints || [],
      commonMistakes: q.commonMistakes || [],
      tags: item.tags || [],
      isPublished: true,
      createdBy: admin?._id,
    }));

    await Question.deleteMany({ topic: topicDoc._id });
    const inserted = await Question.insertMany([...mcqs, ...interviews]);
    questionCount += inserted.length;
  }

  // Pre-seed 2 completed & 2 bookmarked topics for demo student if empty
  const student = await User.findOne({ email: 'student@prepforge.ai' }).select('_id').lean();
  if (student && seededTopicIds.length >= 4) {
    const progress = await UserProgress.findOne({ user: student._id });
    if (progress) {
      if ((progress.completedTopicIds || []).length === 0) {
        progress.completedTopicIds = [seededTopicIds[0], seededTopicIds[3]];
      }
      if ((progress.bookmarkedTopicIds || []).length === 0) {
        progress.bookmarkedTopicIds = [seededTopicIds[2], seededTopicIds[10]];
      }
      await progress.save();
    }
  }

  console.log(
    `Phase 2 seed completed: ${ALL_SUBJECTS.length} subjects, ${topicCount} topics, ${questionCount} questions.`
  );
  await mongoose.disconnect();
}

seedPhase2().catch(async (err) => {
  console.error('Phase 2 seed error:', err);
  await mongoose.disconnect();
  process.exit(1);
});
