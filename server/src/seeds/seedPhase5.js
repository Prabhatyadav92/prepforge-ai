import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import CodingProblem from '../models/CodingProblem.js';

const CODING_PROBLEMS = [
  {
    title: 'Two Sum',
    slug: 'two-sum',
    difficulty: 'Easy',
    category: 'Arrays',
    functionName: 'twoSum',
    description:
      'Given an array of integers `nums` and an integer `target`, return indices `[i, j]` of the two numbers such that they add up to `target` (`i < j`). You may assume each input has exactly one solution, and you may not use the same element twice.',
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i], target <= 10^9', 'Exactly one valid answer exists'],
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', explanation: 'nums[0] + nums[1] == 9' },
      { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]', explanation: 'nums[1] + nums[2] == 6' },
    ],
    starterCode: {
      javascript: `function twoSum(nums, target) {\n  // Write your solution here\n  \n}`,
      python: `def twoSum(nums, target):\n    # Write your solution here\n    pass`,
    },
    testCases: [
      { inputArgs: [[2, 7, 11, 15], 9], expectedOutput: [0, 1], displayInput: '[2,7,11,15], 9', displayExpected: '[0,1]', isHidden: false },
      { inputArgs: [[3, 2, 4], 6], expectedOutput: [1, 2], displayInput: '[3,2,4], 6', displayExpected: '[1,2]', isHidden: false },
      { inputArgs: [[3, 3], 6], expectedOutput: [0, 1], displayInput: '[3,3], 6', displayExpected: '[0,1]', isHidden: true },
      { inputArgs: [[-1, -2, -3, -4, -5], -8], expectedOutput: [2, 4], displayInput: '[-1,-2,-3,-4,-5], -8', displayExpected: '[2,4]', isHidden: true },
    ],
    hints: ['Store previously seen values and their indices in a HashMap/Map for O(1) complement lookup.'],
    editorialSolution: 'Use a hash map mapping value -> index. For each element x, check if (target - x) already exists in the map. Time: O(n), Space: O(n).',
  },
  {
    title: 'Maximum Subarray',
    slug: 'maximum-subarray',
    difficulty: 'Medium',
    category: 'Arrays',
    functionName: 'maxSubArray',
    description:
      'Given an integer array `nums`, find the contiguous subarray with the largest sum, and return its sum.',
    constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    examples: [
      { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: 'Subarray [4,-1,2,1] has the largest sum 6.' },
      { input: 'nums = [1]', output: '1', explanation: '' },
    ],
    starterCode: {
      javascript: `function maxSubArray(nums) {\n  // Kadane's Algorithm\n  \n}`,
      python: `def maxSubArray(nums):\n    # Kadane's Algorithm\n    pass`,
    },
    testCases: [
      { inputArgs: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expectedOutput: 6, displayInput: '[-2,1,-3,4,-1,2,1,-5,4]', displayExpected: '6', isHidden: false },
      { inputArgs: [[1]], expectedOutput: 1, displayInput: '[1]', displayExpected: '1', isHidden: false },
      { inputArgs: [[5, 4, -1, 7, 8]], expectedOutput: 23, displayInput: '[5,4,-1,7,8]', displayExpected: '23', isHidden: true },
      { inputArgs: [[-5, -2, -9]], expectedOutput: -2, displayInput: '[-5,-2,-9]', displayExpected: '-2', isHidden: true },
    ],
    hints: ['At each index, decide whether to extend the previous subarray or start fresh at nums[i].'],
    editorialSolution: "Kadane's algorithm tracks `cur = Math.max(x, cur + x)` and `best = Math.max(best, cur)` in O(n) time and O(1) space.",
  },
  {
    title: 'Valid Anagram',
    slug: 'valid-anagram',
    difficulty: 'Easy',
    category: 'Strings',
    functionName: 'isAnagram',
    description:
      'Given two strings `s` and `t`, return `true` if `t` is an anagram of `s`, and `false` otherwise.',
    constraints: ['1 <= s.length, t.length <= 5 * 10^4', 's and t consist of lowercase English letters'],
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: 'true', explanation: '' },
      { input: 's = "rat", t = "car"', output: 'false', explanation: '' },
    ],
    starterCode: {
      javascript: `function isAnagram(s, t) {\n  \n}`,
      python: `def isAnagram(s, t):\n    pass`,
    },
    testCases: [
      { inputArgs: ['anagram', 'nagaram'], expectedOutput: true, displayInput: '"anagram", "nagaram"', displayExpected: 'true', isHidden: false },
      { inputArgs: ['rat', 'car'], expectedOutput: false, displayInput: '"rat", "car"', displayExpected: 'false', isHidden: false },
      { inputArgs: ['aacc', 'ccac'], expectedOutput: false, displayInput: '"aacc", "ccac"', displayExpected: 'false', isHidden: true },
    ],
    hints: ['Compare character frequency counts using an array of size 26 or a map.'],
    editorialSolution: 'Check lengths first, then increment character counts for `s` and decrement for `t` in O(n) time and O(1) space.',
  },
  {
    title: 'Longest Substring Without Repeating Characters',
    slug: 'longest-substring-no-repeat',
    difficulty: 'Medium',
    category: 'Strings',
    functionName: 'lengthOfLongestSubstring',
    description:
      'Given a string `s`, find the length of the longest substring without repeating characters.',
    constraints: ['0 <= s.length <= 5 * 10^4', 's consists of English letters, digits, symbols and spaces'],
    examples: [
      { input: 's = "abcabcbb"', output: '3', explanation: 'The answer is "abc", with length 3.' },
      { input: 's = "bbbbb"', output: '1', explanation: 'The answer is "b", with length 1.' },
    ],
    starterCode: {
      javascript: `function lengthOfLongestSubstring(s) {\n  \n}`,
      python: `def lengthOfLongestSubstring(s):\n    pass`,
    },
    testCases: [
      { inputArgs: ['abcabcbb'], expectedOutput: 3, displayInput: '"abcabcbb"', displayExpected: '3', isHidden: false },
      { inputArgs: ['bbbbb'], expectedOutput: 1, displayInput: '"bbbbb"', displayExpected: '1', isHidden: false },
      { inputArgs: ['pwwkew'], expectedOutput: 3, displayInput: '"pwwkew"', displayExpected: '3', isHidden: true },
      { inputArgs: [''], expectedOutput: 0, displayInput: '""', displayExpected: '0', isHidden: true },
    ],
    hints: ['Use a sliding window `[left, right]` and store each character’s latest index in a Map.'],
    editorialSolution: 'Maintain a sliding window moving `left = Math.max(left, lastSeen[ch] + 1)` whenever `ch` repeats. Time: O(n), Space: O(min(n, charset)).',
  },
  {
    title: 'Binary Search',
    slug: 'binary-search',
    difficulty: 'Easy',
    category: 'Binary Search',
    functionName: 'search',
    description:
      'Given a sorted array of distinct integers `nums` in ascending order and an integer `target`, write a function to search `target` in `nums`. If `target` exists, return its index; otherwise return `-1`. Must run in `O(log n)` time.',
    constraints: ['1 <= nums.length <= 10^4', 'All integers in nums are unique and sorted ascending'],
    examples: [
      { input: 'nums = [-1,0,3,5,9,12], target = 9', output: '4', explanation: '9 exists at index 4.' },
      { input: 'nums = [-1,0,3,5,9,12], target = 2', output: '-1', explanation: '' },
    ],
    starterCode: {
      javascript: `function search(nums, target) {\n  \n}`,
      python: `def search(nums, target):\n    pass`,
    },
    testCases: [
      { inputArgs: [[-1, 0, 3, 5, 9, 12], 9], expectedOutput: 4, displayInput: '[-1,0,3,5,9,12], 9', displayExpected: '4', isHidden: false },
      { inputArgs: [[-1, 0, 3, 5, 9, 12], 2], expectedOutput: -1, displayInput: '[-1,0,3,5,9,12], 2', displayExpected: '-1', isHidden: false },
      { inputArgs: [[5], 5], expectedOutput: 0, displayInput: '[5], 5', displayExpected: '0', isHidden: true },
    ],
    hints: ['Maintain `lo` and `hi` pointers and compute `mid = lo + Math.floor((hi - lo) / 2)`.'],
    editorialSolution: 'Classic iterative binary search halving the search space each step in O(log n) time and O(1) space.',
  },
  {
    title: 'Median of Two Sorted Arrays',
    slug: 'median-two-sorted-arrays',
    difficulty: 'Hard',
    category: 'Binary Search',
    functionName: 'findMedianSortedArrays',
    description:
      'Given two sorted arrays `nums1` and `nums2` of size `m` and `n` respectively, return the median of the two sorted arrays. Target overall run time complexity is `O(log(m + n))`.',
    constraints: ['0 <= m, n <= 1000', '1 <= m + n <= 2000'],
    examples: [
      { input: 'nums1 = [1,3], nums2 = [2]', output: '2', explanation: 'Merged array = [1,2,3], median is 2.' },
      { input: 'nums1 = [1,2], nums2 = [3,4]', output: '2.5', explanation: '(2 + 3) / 2 = 2.5.' },
    ],
    starterCode: {
      javascript: `function findMedianSortedArrays(nums1, nums2) {\n  \n}`,
      python: `def findMedianSortedArrays(nums1, nums2):\n    pass`,
    },
    testCases: [
      { inputArgs: [[1, 3], [2]], expectedOutput: 2, displayInput: '[1,3], [2]', displayExpected: '2', isHidden: false },
      { inputArgs: [[1, 2], [3, 4]], expectedOutput: 2.5, displayInput: '[1,2], [3,4]', displayExpected: '2.5', isHidden: false },
      { inputArgs: [[], [1]], expectedOutput: 1, displayInput: '[], [1]', displayExpected: '1', isHidden: true },
    ],
    hints: ['Binary search the partition index on the smaller array so left halves hold half of all elements.'],
    editorialSolution: 'Partition the smaller array with binary search ensuring `maxLeft1 <= minRight2` and `maxLeft2 <= minRight1` in O(log(min(m, n))) time.',
  },
  {
    title: 'Reverse Linked List (Serialized)',
    slug: 'reverse-linked-list',
    difficulty: 'Easy',
    category: 'Linked Lists',
    functionName: 'reverseList',
    description:
      'Given a singly linked list represented as an array of node values `head` (or build `ListNode` internally and reverse pointers), return the reversed linked list values as an array.',
    constraints: ['0 <= head.length <= 5000', '-5000 <= val <= 5000'],
    examples: [
      { input: 'head = [1,2,3,4,5]', output: '[5,4,3,2,1]', explanation: '' },
      { input: 'head = []', output: '[]', explanation: '' },
    ],
    starterCode: {
      javascript: `function reverseList(head) {\n  // Build nodes or reverse iteratively using prev/curr pointers\n  \n}`,
      python: `def reverseList(head):\n    pass`,
    },
    testCases: [
      { inputArgs: [[1, 2, 3, 4, 5]], expectedOutput: [5, 4, 3, 2, 1], displayInput: '[1,2,3,4,5]', displayExpected: '[5,4,3,2,1]', isHidden: false },
      { inputArgs: [[1, 2]], expectedOutput: [2, 1], displayInput: '[1,2]', displayExpected: '[2,1]', isHidden: false },
      { inputArgs: [[]], expectedOutput: [], displayInput: '[]', displayExpected: '[]', isHidden: true },
    ],
    hints: ['Track `prev = null`, `curr = node`, save `next = curr.next`, redirect `curr.next = prev`, and advance.'],
    editorialSolution: 'Iterative pointer reversal runs in O(n) time and O(1) extra pointer space.',
  },
  {
    title: 'Maximum Depth of Binary Tree',
    slug: 'max-depth-binary-tree',
    difficulty: 'Easy',
    category: 'Trees',
    functionName: 'maxDepth',
    description:
      'Given the level-order array representation of a binary tree `tree` (where `null` marks absent children), return its maximum depth—the number of nodes along the longest path from the root node down to the farthest leaf node.',
    constraints: ['0 <= tree.length <= 10^4'],
    examples: [
      { input: 'tree = [3,9,20,null,null,15,7]', output: '3', explanation: 'Longest path 3 -> 20 -> 15 (or 7) has 3 nodes.' },
      { input: 'tree = [1,null,2]', output: '2', explanation: '' },
    ],
    starterCode: {
      javascript: `function maxDepth(tree) {\n  // Index i has left child 2*i+1 and right child 2*i+2\n  \n}`,
      python: `def maxDepth(tree):\n    pass`,
    },
    testCases: [
      { inputArgs: [[3, 9, 20, null, null, 15, 7]], expectedOutput: 3, displayInput: '[3,9,20,null,null,15,7]', displayExpected: '3', isHidden: false },
      { inputArgs: [[1, null, 2]], expectedOutput: 2, displayInput: '[1,null,2]', displayExpected: '2', isHidden: false },
      { inputArgs: [[]], expectedOutput: 0, displayInput: '[]', displayExpected: '0', isHidden: true },
    ],
    hints: ['Recursively compute `1 + Math.max(dfs(2*i+1), dfs(2*i+2))` when `i < tree.length && tree[i] !== null`.'],
    editorialSolution: 'DFS recursion returns `0` for null/out-of-bounds nodes and `1 + max(leftDepth, rightDepth)` otherwise. Time: O(n).',
  },
  {
    title: 'Number of Islands',
    slug: 'number-of-islands',
    difficulty: 'Medium',
    category: 'Graphs',
    functionName: 'numIslands',
    description:
      'Given an `m x n` 2D binary grid `grid` where `"1"` represents land and `"0"` represents water, return the number of islands (connected horizontally or vertically).',
    constraints: ['1 <= m, n <= 300', 'grid[i][j] is "0" or "1"'],
    examples: [
      {
        input: 'grid = [["1","1","0","0"],["1","1","0","0"],["0","0","1","0"],["0","0","0","1"]]',
        output: '3',
        explanation: 'Three disconnected land components.',
      },
    ],
    starterCode: {
      javascript: `function numIslands(grid) {\n  \n}`,
      python: `def numIslands(grid):\n    pass`,
    },
    testCases: [
      {
        inputArgs: [[['1', '1', '1', '1', '0'], ['1', '1', '0', '1', '0'], ['1', '1', '0', '0', '0'], ['0', '0', '0', '0', '0']]],
        expectedOutput: 1,
        displayInput: '4x5 grid (1 island)',
        displayExpected: '1',
        isHidden: false,
      },
      {
        inputArgs: [[['1', '1', '0', '0'], ['1', '1', '0', '0'], ['0', '0', '1', '0'], ['0', '0', '0', '1']]],
        expectedOutput: 3,
        displayInput: '4x4 grid (3 islands)',
        displayExpected: '3',
        isHidden: false,
      },
      {
        inputArgs: [[['0', '0'], ['0', '0']]],
        expectedOutput: 0,
        displayInput: '2x2 all water',
        displayExpected: '0',
        isHidden: true,
      },
    ],
    hints: ['Iterate every cell; when `"1"` is found, increment count and flood-fill (DFS/BFS) connected `"1"`s to `"0"`.'],
    editorialSolution: 'DFS/BFS flood-fill marks visited land in-place in O(m * n) time.',
  },
  {
    title: 'House Robber',
    slug: 'house-robber',
    difficulty: 'Medium',
    category: 'Dynamic Programming',
    functionName: 'rob',
    description:
      'Given an integer array `nums` representing the amount of money at each house along a street, return the maximum amount you can rob without robbing two adjacent houses.',
    constraints: ['1 <= nums.length <= 100', '0 <= nums[i] <= 400'],
    examples: [
      { input: 'nums = [1,2,3,1]', output: '4', explanation: 'Rob house 0 (1) + house 2 (3) = 4.' },
      { input: 'nums = [2,7,9,3,1]', output: '12', explanation: 'Rob 2 + 9 + 1 = 12.' },
    ],
    starterCode: {
      javascript: `function rob(nums) {\n  \n}`,
      python: `def rob(nums):\n    pass`,
    },
    testCases: [
      { inputArgs: [[1, 2, 3, 1]], expectedOutput: 4, displayInput: '[1,2,3,1]', displayExpected: '4', isHidden: false },
      { inputArgs: [[2, 7, 9, 3, 1]], expectedOutput: 12, displayInput: '[2,7,9,3,1]', displayExpected: '12', isHidden: false },
      { inputArgs: [[2, 1, 1, 2]], expectedOutput: 4, displayInput: '[2,1,1,2]', displayExpected: '4', isHidden: true },
    ],
    hints: ['Transition: `dp[i] = Math.max(dp[i - 1], dp[i - 2] + nums[i])`.'],
    editorialSolution: 'Track just `prev2` and `prev1` in O(n) time and O(1) space.',
  },
  {
    title: 'Flatten Deeply Nested Array',
    slug: 'flatten-nested-array',
    difficulty: 'Medium',
    category: 'JavaScript',
    functionName: 'flat',
    description:
      'Given a multi-dimensional array `arr` and a depth `n`, return a flattened version of that array up to depth `n` without relying on built-in `Array.prototype.flat`.',
    constraints: ['0 <= nested depth <= 100', '0 <= n <= 100'],
    examples: [
      { input: 'arr = [1, 2, 3, [4, 5, 6], [7, 8, [9, 10]]], n = 1', output: '[1,2,3,4,5,6,7,8,[9,10]]', explanation: 'Flattened only 1 level deep.' },
    ],
    starterCode: {
      javascript: `function flat(arr, n) {\n  // Implement without Array.prototype.flat\n  \n}`,
      python: `def flat(arr, n):\n    pass`,
    },
    testCases: [
      { inputArgs: [[1, 2, 3, [4, 5, 6], [7, 8, [9, 10]]], 0], expectedOutput: [1, 2, 3, [4, 5, 6], [7, 8, [9, 10]]], displayInput: '[1,2,3,[4,5,6],[7,8,[9,10]]], 0', displayExpected: '[1,2,3,[4,5,6],[7,8,[9,10]]]', isHidden: false },
      { inputArgs: [[1, 2, 3, [4, 5, 6], [7, 8, [9, 10]]], 1], expectedOutput: [1, 2, 3, 4, 5, 6, 7, 8, [9, 10]], displayInput: '[1,2,3,[4,5,6],[7,8,[9,10]]], 1', displayExpected: '[1,2,3,4,5,6,7,8,[9,10]]', isHidden: false },
      { inputArgs: [[[1, [2, [3]]]], 2], expectedOutput: [1, 2, 3], displayInput: '[[1,[2,[3]]]], 2', displayExpected: '[1,2,3]', isHidden: true },
    ],
    hints: ['Use recursion passing `depth = n - 1` whenever an element is an array and `n > 0`.'],
    editorialSolution: 'Recursively push flattened elements when `Array.isArray(el) && n > 0`, otherwise push `el` directly.',
  },
];

async function seedPhase5() {
  await connectDB();

  let count = 0;
  for (const item of CODING_PROBLEMS) {
    await CodingProblem.findOneAndUpdate(
      { slug: item.slug },
      { $set: { ...item, isPublished: true } },
      { upsert: true, new: true }
    );
    count += 1;
  }

  console.log(`Phase 5 seed completed: ${count} coding problems across all 8 categories.`);
  await mongoose.disconnect();
}

seedPhase5().catch(async (err) => {
  console.error('Phase 5 seed error:', err);
  await mongoose.disconnect();
  process.exit(1);
});
