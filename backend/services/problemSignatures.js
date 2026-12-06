const PROBLEM_SIGNATURES = Object.freeze({
  'two-sum': {
    functionName: 'twoSum',
    params: [
      { name: 'nums', type: 'int[]' },
      { name: 'target', type: 'int' },
    ],
    returnType: 'int[]',
  },

  'valid-parentheses': {
    functionName: 'isValid',
    params: [{ name: 's', type: 'string' }],
    returnType: 'boolean',
  },

  'best-time-to-buy-and-sell-stock': {
    functionName: 'maxProfit',
    params: [{ name: 'prices', type: 'int[]' }],
    returnType: 'int',
  },

  'valid-palindrome': {
    functionName: 'isPalindrome',
    params: [{ name: 's', type: 'string' }],
    returnType: 'boolean',
  },

  'maximum-subarray': {
    functionName: 'maxSubArray',
    params: [{ name: 'nums', type: 'int[]' }],
    returnType: 'int',
  },

  'climbing-stairs': {
    functionName: 'climbStairs',
    params: [{ name: 'n', type: 'int' }],
    returnType: 'int',
  },

  'binary-search': {
    functionName: 'search',
    params: [
      { name: 'nums', type: 'int[]' },
      { name: 'target', type: 'int' },
    ],
    returnType: 'int',
  },

  'contains-duplicate': {
    functionName: 'containsDuplicate',
    params: [{ name: 'nums', type: 'int[]' }],
    returnType: 'boolean',
  },

  'valid-anagram': {
    functionName: 'isAnagram',
    params: [
      { name: 's', type: 'string' },
      { name: 't', type: 'string' },
    ],
    returnType: 'boolean',
  },

  'longest-substring-without-repeating-characters': {
    functionName: 'lengthOfLongestSubstring',
    params: [{ name: 's', type: 'string' }],
    returnType: 'int',
  },

  'longest-palindromic-substring': {
    functionName: 'longestPalindrome',
    params: [{ name: 's', type: 'string' }],
    returnType: 'string',
  },

  'search-in-rotated-sorted-array': {
    functionName: 'search',
    params: [
      { name: 'nums', type: 'int[]' },
      { name: 'target', type: 'int' },
    ],
    returnType: 'int',
  },

  // These require additional language-specific support in the harness.
  'reverse-string': {
    functionName: 'reverseString',
    params: [{ name: 's', type: 'char[]' }],
    returnType: 'void',
    special: 'mutates-first-argument',
  },

  'linked-list-cycle': {
    functionName: 'hasCycle',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'boolean',
    special: 'cycle-list-builder',
  },

  'diameter-of-binary-tree': {
    functionName: 'diameterOfBinaryTree',
    params: [{ name: 'root', type: 'TreeNode' }],
    returnType: 'int',
    special: 'tree-builder',
  },

  'merge-intervals': {
    functionName: 'merge',
    params: [{ name: 'intervals', type: 'int[][]' }],
    returnType: 'int[][]',
    special: 'nested-array',
  },

  'number-of-islands': {
    functionName: 'numIslands',
    params: [{ name: 'grid', type: 'char[][]' }],
    returnType: 'int',
    special: 'char-grid',
  },

  '3sum': {
    functionName: 'threeSum',
    params: [{ name: 'nums', type: 'int[]' }],
    returnType: 'int[][]',
  },

  'course-schedule': {
    functionName: 'canFinish',
    params: [
      { name: 'numCourses', type: 'int' },
      { name: 'prerequisites', type: 'int[][]' },
    ],
    returnType: 'boolean',
    special: 'nested-array',
  },

  'lru-cache': {
    special: 'operation-sequence',
  },
});

function getProblemSignature(slug) {
  return PROBLEM_SIGNATURES[slug] || null;
}

module.exports = {
  PROBLEM_SIGNATURES,
  getProblemSignature,
};