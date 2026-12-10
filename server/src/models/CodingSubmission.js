import mongoose from 'mongoose';

const testResultSchema = new mongoose.Schema(
  {
    index: Number,
    passed: Boolean,
    displayInput: String,
    expectedOutput: String,
    actualOutput: String,
    hidden: Boolean,
    error: String,
  },
  { _id: false }
);

const codingSubmissionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    problem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CodingProblem',
      required: true,
      index: true,
    },
    language: {
      type: String,
      enum: ['javascript', 'python'],
      required: true,
    },
    code: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: [
        'Pending',
        'Accepted',
        'Wrong Answer',
        'Time Limit Exceeded',
        'Runtime Error',
        'Compilation Error',
        'Sandbox Unavailable',
      ],
      default: 'Pending',
    },
    executionResult: {
      passedCount: { type: Number, default: 0 },
      totalCount: { type: Number, default: 0 },
      runtimeMs: { type: Number, default: 0 },
      stdout: { type: String, default: '' },
      stderr: { type: String, default: '' },
      testCaseResults: { type: [testResultSchema], default: [] },
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

codingSubmissionSchema.index({ user: 1, problem: 1, createdAt: -1 });

const CodingSubmission = mongoose.model('CodingSubmission', codingSubmissionSchema);
export default CodingSubmission;
