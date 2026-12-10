import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import CodingProblem from '../models/CodingProblem.js';
import { EXTRA_CASES_PART_1 } from './dsa/extraCasesPart1.js';
import { EXTRA_CASES_PART_2 } from './dsa/extraCasesPart2.js';

const ALL_EXTRA = { ...EXTRA_CASES_PART_1, ...EXTRA_CASES_PART_2 };

async function seedMoreTestCases() {
  await connectDB();

  const problems = await CodingProblem.find({ isPublished: true });
  let updated = 0;
  let minCases = Infinity;

  for (const problem of problems) {
    const extras = ALL_EXTRA[problem.slug];
    if (!extras || !Array.isArray(extras)) {
      minCases = Math.min(minCases, problem.testCases.length);
      continue;
    }

    // Keep first 3 base cases (2 visible + 1 hidden) and append verified hidden cases idempotently
    const baseCases = problem.testCases.slice(0, 3);
    const formattedExtras = extras.map(([inputArgs, expectedOutput]) => ({
      inputArgs,
      expectedOutput,
      displayInput: inputArgs.map((arg) => JSON.stringify(arg)).join(', '),
      displayExpected: JSON.stringify(expectedOutput),
      isHidden: true,
    }));

    const combined = [...baseCases, ...formattedExtras];
    problem.testCases = combined;
    await problem.save();
    updated += 1;
    minCases = Math.min(minCases, combined.length);
  }

  console.log(
    `Enriched ${updated} DSA problems with extra test cases. Minimum test cases per problem: ${minCases}`
  );
  await mongoose.disconnect();
}

seedMoreTestCases().catch(async (err) => {
  console.error('Seed extra test cases error:', err);
  await mongoose.disconnect();
  process.exit(1);
});
