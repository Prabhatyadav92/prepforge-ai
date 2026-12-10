import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    mode: {
      type: String,
      enum: ['practice', 'placement-mock'],
      default: 'practice',
    },
    scope: {
      type: String,
      enum: ['topic', 'subject', 'random', 'placement-pack'],
      default: 'random',
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      default: null,
    },
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      default: null,
    },
    difficulty: {
      type: String,
      enum: ['All', 'Easy', 'Medium', 'Hard'],
      default: 'All',
    },
    requestedCount: {
      type: Number,
      enum: [10, 20, 30, 50],
      default: 10,
    },
    questionCount: {
      type: Number,
      required: true,
      min: 1,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 1,
    },
    questions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

quizSchema.index({ createdBy: 1, createdAt: -1 });

const Quiz = mongoose.model('Quiz', quizSchema);
export default Quiz;
