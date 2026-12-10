import mongoose from 'mongoose';

export const CODING_CATEGORIES = [
  'Arrays',
  'Strings',
  'Binary Search',
  'Linked Lists',
  'Trees',
  'Graphs',
  'Dynamic Programming',
  'JavaScript',
];

const exampleSchema = new mongoose.Schema(
  {
    input: { type: String, required: true },
    output: { type: String, required: true },
    explanation: { type: String, default: '' },
  },
  { _id: false }
);

const testCaseSchema = new mongoose.Schema(
  {
    inputArgs: { type: [mongoose.Schema.Types.Mixed], default: [] },
    expectedOutput: { type: mongoose.Schema.Types.Mixed, default: null },
    displayInput: { type: String, required: true },
    displayExpected: { type: String, required: true },
    isHidden: { type: Boolean, default: false },
  },
  { _id: false }
);

const codingProblemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: CODING_CATEGORIES,
      required: true,
      index: true,
    },
    functionName: {
      type: String,
      required: true,
      trim: true,
    },
    constraints: {
      type: [String],
      default: [],
    },
    examples: {
      type: [exampleSchema],
      default: [],
    },
    starterCode: {
      javascript: { type: String, default: '' },
      python: { type: String, default: '' },
    },
    testCases: {
      type: [testCaseSchema],
      default: [],
    },
    hints: {
      type: [String],
      default: [],
    },
    editorialSolution: {
      type: String,
      default: '',
    },
    totalSubmissions: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAccepted: {
      type: Number,
      default: 0,
      min: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

codingProblemSchema.index({ category: 1, difficulty: 1, isPublished: 1 });
codingProblemSchema.index({ title: 'text', description: 'text' });

const CodingProblem = mongoose.model('CodingProblem', codingProblemSchema);
export default CodingProblem;
