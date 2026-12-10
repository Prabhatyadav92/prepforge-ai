import mongoose from 'mongoose';

const weakAreaSchema = new mongoose.Schema(
  {
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
    },
    topicTitle: {
      type: String,
      required: true,
    },
    subjectName: {
      type: String,
      default: '',
    },
    accuracy: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    attempts: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const userProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    preparationScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    totalQuestionsAttempted: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalCorrectAnswers: {
      type: Number,
      default: 0,
      min: 0,
    },
    codingProblemsSolved: {
      type: Number,
      default: 0,
      min: 0,
    },
    interviewSessionsCompleted: {
      type: Number,
      default: 0,
      min: 0,
    },
    currentStreak: {
      type: Number,
      default: 0,
      min: 0,
    },
    longestStreak: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastActiveDate: {
      type: String,
      default: '',
    },
    completedTopicIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Topic',
      },
    ],
    bookmarkedTopicIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Topic',
      },
    ],
    solvedProblemIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'CodingProblem',
      },
    ],
    weakAreas: {
      type: [weakAreaSchema],
      default: [],
    },
  },
  { timestamps: true }
);

const UserProgress = mongoose.model('UserProgress', userProgressSchema);
export default UserProgress;
