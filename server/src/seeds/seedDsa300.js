import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import CodingProblem from '../models/CodingProblem.js';
import { ARRAYS_PROBLEMS } from './dsa/arrays.dsa.js';
import { STRINGS_PROBLEMS } from './dsa/strings.dsa.js';
import { BINARY_SEARCH_PROBLEMS } from './dsa/binarySearch.dsa.js';
import { LINKED_LIST_PROBLEMS } from './dsa/linkedLists.dsa.js';
import { TREES_PROBLEMS } from './dsa/trees.dsa.js';
import { GRAPHS_PROBLEMS } from './dsa/graphs.dsa.js';
import { DP_PROBLEMS } from './dsa/dp.dsa.js';
import { JAVASCRIPT_PROBLEMS } from './dsa/javascript.dsa.js';

const ALL_DSA_PROBLEMS = [
  ...ARRAYS_PROBLEMS,
  ...STRINGS_PROBLEMS,
  ...BINARY_SEARCH_PROBLEMS,
  ...LINKED_LIST_PROBLEMS,
  ...TREES_PROBLEMS,
  ...GRAPHS_PROBLEMS,
  ...DP_PROBLEMS,
  ...JAVASCRIPT_PROBLEMS,
];

async function seedDsa300() {
  await connectDB();

  const ops = ALL_DSA_PROBLEMS.map((problem) => ({
    updateOne: {
      filter: { slug: problem.slug },
      update: { $set: problem },
      upsert: true,
    },
  }));

  const result = await CodingProblem.bulkWrite(ops, { ordered: false });
  const totalCount = await CodingProblem.countDocuments({ isPublished: true });

  console.log(
    `DSA seed completed: processed ${ALL_DSA_PROBLEMS.length} famous interview problems ` +
      `(inserted: ${result.upsertedCount}, modified: ${result.modifiedCount}). ` +
      `Total published coding problems in MongoDB: ${totalCount}`
  );

  await mongoose.disconnect();
}

seedDsa300().catch(async (err) => {
  console.error('DSA 300+ seed error:', err);
  await mongoose.disconnect();
  process.exit(1);
});
