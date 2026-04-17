const mongoose = require('mongoose');
const Problem = require('../models/Problem');
const Category = require('../models/Category');
require('dotenv').config();

// Sample problems data
const sampleProblems = [
  {
    title: "Two Sum",
    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
    difficulty: "easy",
    category: "arrays",
    tags: ["arrays", "hashing", "two-pointers"],
    inputFormat: "First line contains integer n (array size). Second line contains n space-separated integers. Third line contains target integer.",
    outputFormat: "Two space-separated integers representing the indices of the numbers that add up to target.",
    constraints: [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i] <= 10^9",
      "-10^9 <= target <= 10^9",
      "Only one valid answer exists."
    ],
    examples: [
      {
        input: "4\n2 7 11 15\n9",
        output: "0 1",
        explanation: "Because nums[0] + nums[1] == 9, we return [0, 1]."
      },
      {
        input: "3\n3 2 4\n6",
        output: "1 2",
        explanation: "Because nums[1] + nums[2] == 6, we return [1, 2]."
      }
    ],
    testCases: [
      {
        input: "4\n2 7 11 15\n9",
        output: "0 1",
        isHidden: false,
        weight: 1
      },
      {
        input: "3\n3 2 4\n6",
        output: "1 2",
        isHidden: false,
        weight: 1
      },
      {
        input: "5\n-1 -2 -3 -4 -5\n-8",
        output: "2 4",
        isHidden: true,
        weight: 2
      }
    ],
    solution: {
      approach: "Use a hash map to store the complement of each number as we iterate through the array.",
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      referenceCode: [
        {
          language: "python",
          code: "def twoSum(nums, target):\n    complement_map = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in complement_map:\n            return [complement_map[complement], i]\n        complement_map[num] = i\n    return []"
        },
        {
          language: "javascript",
          code: "function twoSum(nums, target) {\n    const complementMap = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const complement = target - nums[i];\n        if (complementMap.has(complement)) {\n            return [complementMap.get(complement), i];\n        }\n        complementMap.set(nums[i], i);\n    }\n    return [];\n}"
        }
      ]
    },
    hints: [
      {
        title: "Hash Map Approach",
        content: "Think about using a hash map to store numbers you've seen so far and their indices."
      },
      {
        title: "Time Complexity",
        content: "Can you solve this in O(n) time complexity instead of O(n^2)?"
      }
    ]
  },
  {
    title: "Binary Search",
    description: "Given a sorted array of distinct integers and a target value, return the index if the target is found. If not, return the index where it would be if it were inserted in order.",
    difficulty: "medium",
    category: "algorithms",
    tags: ["binary-search", "arrays", "sorting"],
    inputFormat: "First line contains integer n (array size). Second line contains n space-separated sorted integers. Third line contains target integer.",
    outputFormat: "Single integer representing the index of target or insertion position.",
    constraints: [
      "1 <= nums.length <= 10^4",
      "-10^4 <= nums[i] <= 10^4",
      "nums contains distinct values sorted in ascending order",
      "-10^4 <= target <= 10^4"
    ],
    examples: [
      {
        input: "4\n1 3 5 6\n5",
        output: "2",
        explanation: "Target 5 is found at index 2."
      },
      {
        input: "4\n1 3 5 6\n2",
        output: "1",
        explanation: "Target 2 would be inserted at index 1."
      }
    ],
    testCases: [
      {
        input: "4\n1 3 5 6\n5",
        output: "2",
        isHidden: false,
        weight: 1
      },
      {
        input: "4\n1 3 5 6\n2",
        output: "1",
        isHidden: false,
        weight: 1
      },
      {
        input: "1\n1\n0",
        output: "0",
        isHidden: true,
        weight: 2
      }
    ],
    solution: {
      approach: "Use binary search to find the target or its insertion position in O(log n) time.",
      timeComplexity: "O(log n)",
      spaceComplexity: "O(1)",
      referenceCode: [
        {
          language: "python",
          code: "def searchInsert(nums, target):\n    left, right = 0, len(nums) - 1\n    while left <= right:\n        mid = (left + right) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            left = mid + 1\n        else:\n            right = mid - 1\n    return left"
        }
      ]
    },
    hints: [
      {
        title: "Binary Search",
        content: "Since the array is sorted, binary search is the optimal approach."
      },
      {
        title: "Edge Cases",
        content: "Consider cases where target is smaller than all elements or larger than all elements."
      }
    ]
  },
  {
    title: "Valid Parentheses",
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.",
    difficulty: "easy",
    category: "stack",
    tags: ["stack", "string", "implementation"],
    inputFormat: "Single line containing the string s.",
    outputFormat: "Print 'true' if valid, 'false' otherwise.",
    constraints: [
      "1 <= s.length <= 10^5",
      "s consists of only '(', ')', '{', '}', '[' and ']'"
    ],
    examples: [
      {
        input: "()",
        output: "true",
        explanation: "Valid parentheses."
      },
      {
        input: "()[]{}",
        output: "true",
        explanation: "All brackets are properly closed."
      },
      {
        input: "(]",
        output: "false",
        explanation: "Mismatched brackets."
      }
    ],
    testCases: [
      {
        input: "()",
        output: "true",
        isHidden: false,
        weight: 1
      },
      {
        input: "()[]{}",
        output: "true",
        isHidden: false,
        weight: 1
      },
      {
        input: "(]",
        output: "false",
        isHidden: true,
        weight: 2
      }
    ],
    solution: {
      approach: "Use a stack to keep track of opening brackets. When encountering a closing bracket, check if it matches the top of the stack.",
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      referenceCode: [
        {
          language: "python",
          code: "def isValid(s):\n    stack = []\n    bracket_map = {')': '(', '}': '{', ']': '['}\n    \n    for char in s:\n        if char in bracket_map.values():\n            stack.append(char)\n        elif char in bracket_map:\n            if not stack or stack.pop() != bracket_map[char]:\n                return False\n        else:\n            return False\n    \n    return not stack"
        }
      ]
    },
    hints: [
      {
        title: "Stack Usage",
        content: "A stack is perfect for this problem - push opening brackets, pop when you find matching closing brackets."
      },
      {
        title: "Mapping",
        content: "Create a mapping of closing brackets to their corresponding opening brackets."
      }
    ]
  }
];

async function seedProblems() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/coding-platform');
    console.log('Connected to MongoDB');

    // Clear existing problems
    await Problem.deleteMany({});
    console.log('Cleared existing problems');

    // Insert sample problems
    const insertedProblems = await Problem.insertMany(sampleProblems);
    console.log(`Inserted ${insertedProblems.length} problems`);

    // Print inserted problems
    insertedProblems.forEach((problem, index) => {
      console.log(`${index + 1}. ${problem.title} (${problem.difficulty})`);
    });

  } catch (error) {
    console.error('Error seeding problems:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the seed function
seedProblems();
