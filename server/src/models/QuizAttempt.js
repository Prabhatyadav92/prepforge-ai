import mongoose from 'mongoose';

const answerEntrySchema = new mongoose.Schema(
  {
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    selectedOptions: {
      type: [String],
      default: [],
    },
    isCorrect: {
      type: Boolean,
      default: false,
    },
    checkedInPractice: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const topicBreakdownSchema = new mongoose.Schema(
  {
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
    },
    topicTitle: String,
    topicSlug: String,
    subjectSlug: String,
    subjectName: String,
    total: Number,
    correct: Number,
    accuracy: Number,
  },
  { _id: false }
);

const quizAttemptSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    mode: {
      type: String,
      enum: ['practice', 'placement-mock'],
      required: true,
    },
    status: {
      type: String,
      enum: ['in_progress', 'submitted', 'expired'],
      default: 'in_progress',
      index: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    submittedAt: {
      type: Date,
    },
    timeTakenSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    answers: {
      type: [answerEntrySchema],
      default: [],
    },
    markedForReview: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
      },
    ],
    score: {
      type: Number,
      default: 0,
    },
    maxScore: {
      type: Number,
      default: 0,
    },
    correctCount: {
      type: Number,
      default: 0,
    },
    incorrectCount: {
      type: Number,
      default: 0,
    },
    unattemptedCount: {
      type: Number,
      default: 0,
    },
    accuracy: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    topicBreakdown: {
      type: [topicBreakdownSchema],
      default: [],
    },
    weakTopics: [
      {
        topic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
        topicTitle: String,
        topicSlug: String,
        subjectSlug: String,
        subjectName: String,
        accuracy: Number,
      },
    ],
  },
  { timestamps: true }
);

quizAttemptSchema.index({ user: 1, createdAt: -1 });
quizAttemptSchema.index({ user: 1, status: 1 });

const QuizAttempt = mongoose.model('QuizAttempt', quizAttemptSchema);
export default QuizAttempt;
