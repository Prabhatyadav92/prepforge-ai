import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      enum: ['A', 'B', 'C', 'D', 'E'],
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['MCQ', 'Interview'],
      required: true,
      index: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
      index: true,
    },
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: true,
      index: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
      index: true,
    },
    questionFormat: {
      type: String,
      enum: ['single', 'multiple', 'open'],
      default: 'single',
    },
    prompt: {
      type: String,
      required: [true, 'Question prompt is required'],
      trim: true,
    },
    codeSnippet: {
      type: String,
      default: '',
    },
    options: {
      type: [optionSchema],
      default: [],
    },
    correctAnswers: {
      type: [String],
      default: [],
    },
    sampleAnswer: {
      type: String,
      default: '',
    },
    keyPoints: {
      type: [String],
      default: [],
    },
    explanation: {
      type: String,
      default: '',
    },
    commonMistakes: {
      type: [String],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

questionSchema.index({ subject: 1, topic: 1, type: 1, difficulty: 1, isPublished: 1 });
questionSchema.index({ prompt: 'text', tags: 'text' });

const Question = mongoose.model('Question', questionSchema);
export default Question;
