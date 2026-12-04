import type { CodingProblem } from '../types/index';

export const DSA_CATEGORIES: string[] = [
  'Arrays',
  'Strings',
  'Searching and Sorting',
  'Linked Lists',
  'Stacks and Queues',
  'Hashing',
  'Recursion',
  'Binary Search',
  'Trees',
  'Binary Search Trees',
  'Graphs',
  'Dynamic Programming',
  'Greedy Algorithms',
  'Sliding Window',
  'Two Pointers',
  'Bit Manipulation',
];

export const DSA_PROBLEMS: CodingProblem[] = [
  {
    id: 'dsa-pair-sum',
    title: 'Target Pair Indices',
    slug: 'target-pair-indices',
    category: 'Arrays',
    difficulty: 'Easy',
    companyTags: ['TCS', 'Infosys', 'Amazon', 'Google'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Given an integer array `nums` and an integer `target`, return the 0-based indices of two distinct elements whose sum equals `target`. You may assume each input has exactly one valid pair.',
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9.' },
      { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]' },
    ],
    constraints: ['2 <= nums.length <= 10^5', '-10^9 <= nums[i], target <= 10^9', 'Aim for O(n) time complexity.'],
    hints: [
      'A brute-force nested loop takes O(n^2). Can you remember previously visited values in O(1)?',
      'Store value -> index in a hash map while iterating once through the array.',
    ],
    starterCode: {
      java: `import java.util.*;

class Solution {
    public int[] targetPair(int[] nums, int target) {
        // TODO: Return indices of two elements summing to target
        return new int[]{};
    }
}`,
      python: `def target_pair(nums: list[int], target: int) -> list[int]:
    # TODO: Return indices of two elements summing to target
    pass`,
      cpp: `#include <vector>
#include <unordered_map>
using namespace std;

class Solution {
public:
    vector<int> targetPair(vector<int>& nums, int target) {
        // TODO: Return indices of two elements summing to target
        return {};
    }
};`,
      javascript: `function targetPair(nums, target) {
  // TODO: Return indices of two elements summing to target
  return [];
}`,
    },
    solutions: {
      java: `import java.util.*;

class Solution {
    public int[] targetPair(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (seen.containsKey(complement)) {
                return new int[]{seen.get(complement), i};
            }
            seen.put(nums[i], i);
        }
        return new int[]{};
    }
}`,
      python: `def target_pair(nums: list[int], target: int) -> list[int]:
    seen = {}
    for i, val in enumerate(nums):
        comp = target - val
        if comp in seen:
            return [seen[comp], i]
        seen[val] = i
    return []`,
      cpp: `#include <vector>
#include <unordered_map>
using namespace std;

class Solution {
public:
    vector<int> targetPair(vector<int>& nums, int target) {
        unordered_map<int, int> seen;
        for (int i = 0; i < (int)nums.size(); i++) {
            int comp = target - nums[i];
            if (seen.count(comp)) return {seen[comp], i};
            seen[nums[i]] = i;
        }
        return {};
    }
};`,
      javascript: `function targetPair(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const comp = target - nums[i];
    if (seen.has(comp)) return [seen.get(comp), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    },
    solutionExplanation:
      'Traverse the array once while storing each number and its index in a HashMap. At index `i`, check whether `target - nums[i]` already exists in the map. If found, return both indices immediately.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    testCases: [
      { input: 'nums=[2,7,11,15], target=9', expectedOutput: '[0, 1]', isSample: true },
      { input: 'nums=[3,2,4], target=6', expectedOutput: '[1, 2]', isSample: true },
      { input: 'nums=[-3,4,3,90], target=0', expectedOutput: '[0, 2]' },
    ],
    requiredPatterns: {
      java: ['HashMap|Map', 'for', 'return'],
      python: ['dict|\\{\\}', 'for', 'return'],
      cpp: ['unordered_map|map', 'for', 'return'],
      javascript: ['Map|\\{\\}', 'for', 'return'],
    },
  },
  {
    id: 'dsa-max-subarray',
    title: 'Maximum Contiguous Gain',
    slug: 'maximum-contiguous-gain',
    category: 'Arrays',
    difficulty: 'Medium',
    companyTags: ['Microsoft', 'Amazon', 'Accenture', 'Infosys'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Given an integer array `gains` representing daily profit or loss values, find the contiguous subarray (containing at least one element) that has the largest sum and return that sum.',
    examples: [
      { input: 'gains = [-2, 1, -3, 4, -1, 2, 1, -5, 4]', output: '6', explanation: 'Subarray [4, -1, 2, 1] sums to 6.' },
      { input: 'gains = [-5, -2, -8]', output: '-2' },
    ],
    constraints: ['1 <= gains.length <= 10^5', '-10^4 <= gains[i] <= 10^4'],
    hints: [
      'Track the best subarray sum ending at the current index.',
      'If the running sum becomes worse than starting fresh at `gains[i]`, reset to `gains[i]` (Kadane’s Algorithm).',
    ],
    starterCode: {
      java: `class Solution {
    public int maxGain(int[] gains) {
        // TODO: Implement Kadane's algorithm
        return 0;
    }
}`,
      python: `def max_gain(gains: list[int]) -> int:
    # TODO: Implement Kadane's algorithm
    pass`,
      cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int maxGain(vector<int>& gains) {
        // TODO: Implement Kadane's algorithm
        return 0;
    }
};`,
      javascript: `function maxGain(gains) {
  // TODO: Implement Kadane's algorithm
  return 0;
}`,
    },
    solutions: {
      java: `class Solution {
    public int maxGain(int[] gains) {
        int current = gains[0];
        int best = gains[0];
        for (int i = 1; i < gains.length; i++) {
            current = Math.max(gains[i], current + gains[i]);
            best = Math.max(best, current);
        }
        return best;
    }
}`,
      python: `def max_gain(gains: list[int]) -> int:
    current = best = gains[0]
    for x in gains[1:]:
        current = max(x, current + x)
        best = max(best, current)
    return best`,
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

class Solution {
public:
    int maxGain(vector<int>& gains) {
        int current = gains[0], best = gains[0];
        for (size_t i = 1; i < gains.size(); i++) {
            current = max(gains[i], current + gains[i]);
            best = max(best, current);
        }
        return best;
    }
};`,
      javascript: `function maxGain(gains) {
  let current = gains[0];
  let best = gains[0];
  for (let i = 1; i < gains.length; i++) {
    current = Math.max(gains[i], current + gains[i]);
    best = Math.max(best, current);
  }
  return best;
}`,
    },
    solutionExplanation:
      'Kadane’s Algorithm maintains `current` (best sum ending at index `i`) and `best` (global maximum). Initializing both to `gains[0]` ensures all-negative arrays return the largest negative element.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    testCases: [
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', expectedOutput: '6', isSample: true },
      { input: '[-5,-2,-8]', expectedOutput: '-2', isSample: true },
      { input: '[5,4,-1,7,8]', expectedOutput: '23' },
    ],
    requiredPatterns: {
      java: ['Math\\.max|if', 'for', 'return'],
      python: ['max|if', 'for', 'return'],
      cpp: ['max|if', 'for', 'return'],
      javascript: ['Math\\.max|if', 'for', 'return'],
    },
  },
  {
    id: 'dsa-anagram-check',
    title: 'Exact Character Anagram',
    slug: 'exact-character-anagram',
    category: 'Strings',
    difficulty: 'Easy',
    companyTags: ['TCS', 'Wipro', 'Capgemini', 'Cognizant'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Given two lowercase English strings `s` and `t`, return `true` if `t` is an anagram of `s` (contains the exact same character frequencies), and `false` otherwise.',
    examples: [
      { input: 's = "listen", t = "silent"', output: 'true' },
      { input: 's = "campus", t = "camper"', output: 'false' },
    ],
    constraints: ['1 <= s.length, t.length <= 5 * 10^4', 'Lowercase English letters a-z only.'],
    hints: ['Check length equality first.', 'Use a fixed size-26 integer frequency array for O(1) extra space.'],
    starterCode: {
      java: `class Solution {
    public boolean isAnagram(String s, String t) {
        // TODO: Verify character frequency match
        return false;
    }
}`,
      python: `def is_anagram(s: str, t: str) -> bool:
    # TODO: Verify character frequency match
    pass`,
      cpp: `#include <string>
using namespace std;

class Solution {
public:
    bool isAnagram(string s, string t) {
        // TODO: Verify character frequency match
        return false;
    }
};`,
      javascript: `function isAnagram(s, t) {
  // TODO: Verify character frequency match
  return false;
}`,
    },
    solutions: {
      java: `class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] freq = new int[26];
        for (int i = 0; i < s.length(); i++) {
            freq[s.charAt(i) - 'a']++;
            freq[t.charAt(i) - 'a']--;
        }
        for (int count : freq) {
            if (count != 0) return false;
        }
        return true;
    }
}`,
      python: `def is_anagram(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False
    freq = [0] * 26
    for ch1, ch2 in zip(s, t):
        freq[ord(ch1) - 97] += 1
        freq[ord(ch2) - 97] -= 1
    return all(c == 0 for c in freq)`,
      cpp: `#include <string>
using namespace std;

class Solution {
public:
    bool isAnagram(string s, string t) {
        if (s.size() != t.size()) return false;
        int freq[26] = {0};
        for (size_t i = 0; i < s.size(); i++) {
            freq[s[i] - 'a']++;
            freq[t[i] - 'a']--;
        }
        for (int c : freq) if (c != 0) return false;
        return true;
    }
};`,
      javascript: `function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const freq = new Array(26).fill(0);
  for (let i = 0; i < s.length; i++) {
    freq[s.charCodeAt(i) - 97]++;
    freq[t.charCodeAt(i) - 97]--;
  }
  return freq.every((c) => c === 0);
}`,
    },
    solutionExplanation:
      'Increment counts for characters in `s` and decrement for `t` in a 26-slot array. If every bucket ends at zero, the strings are anagrams.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    testCases: [
      { input: 's="listen", t="silent"', expectedOutput: 'true', isSample: true },
      { input: 's="campus", t="camper"', expectedOutput: 'false', isSample: true },
      { input: 's="aacc", t="ccac"', expectedOutput: 'false' },
    ],
    requiredPatterns: {
      java: ['length\\(\\)', 'for', 'return'],
      python: ['len\\(', 'for|Counter|sorted', 'return'],
      cpp: ['size\\(\\)|length\\(\\)', 'for', 'return'],
      javascript: ['length', 'for|sort', 'return'],
    },
  },
  {
    id: 'dsa-longest-unique-window',
    title: 'Longest Distinct Substring Length',
    slug: 'longest-distinct-substring',
    category: 'Sliding Window',
    difficulty: 'Medium',
    companyTags: ['Amazon', 'Microsoft', 'IBM', 'Persistent Systems'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Given a string `s`, return the length of the longest contiguous substring that contains no repeating characters.',
    examples: [
      { input: 's = "abcabcbb"', output: '3', explanation: '"abc" has length 3.' },
      { input: 's = "bbbbb"', output: '1' },
    ],
    constraints: ['0 <= s.length <= 5 * 10^4', 'ASCII characters allowed.'],
    hints: ['Maintain a sliding window [left, right] with a map of each character’s last seen index.'],
    starterCode: {
      java: `import java.util.*;

class Solution {
    public int longestUnique(String s) {
        // TODO: Sliding window for longest unique substring
        return 0;
    }
}`,
      python: `def longest_unique(s: str) -> int:
    # TODO: Sliding window for longest unique substring
    pass`,
      cpp: `#include <string>
#include <unordered_map>
using namespace std;

class Solution {
public:
    int longestUnique(string s) {
        // TODO: Sliding window
        return 0;
    }
};`,
      javascript: `function longestUnique(s) {
  // TODO: Sliding window for longest unique substring
  return 0;
}`,
    },
    solutions: {
      java: `import java.util.*;

class Solution {
    public int longestUnique(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (last.containsKey(c)) {
                left = Math.max(left, last.get(c) + 1);
            }
            last.put(c, right);
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
      python: `def longest_unique(s: str) -> int:
    last = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last:
            left = max(left, last[ch] + 1)
        last[ch] = right
        best = max(best, right - left + 1)
    return best`,
      cpp: `#include <string>
#include <unordered_map>
#include <algorithm>
using namespace std;

class Solution {
public:
    int longestUnique(string s) {
        unordered_map<char, int> last;
        int left = 0, best = 0;
        for (int right = 0; right < (int)s.size(); right++) {
            if (last.count(s[right])) left = max(left, last[s[right]] + 1);
            last[s[right]] = right;
            best = max(best, right - left + 1);
        }
        return best;
    }
};`,
      javascript: `function longestUnique(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (last.has(ch)) left = Math.max(left, last.get(ch) + 1);
    last.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    },
    solutionExplanation:
      'Expand `right` across the string. Whenever a character repeats inside the active window, jump `left` directly past its previous occurrence.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(min(n, charset))',
    testCases: [
      { input: '"abcabcbb"', expectedOutput: '3', isSample: true },
      { input: '"bbbbb"', expectedOutput: '1', isSample: true },
      { input: '"pwwkew"', expectedOutput: '3' },
    ],
    requiredPatterns: {
      java: ['Map|Set|int\\[', 'for|while', 'return'],
      python: ['dict|set|\\{\\}', 'for|while', 'return'],
      cpp: ['unordered_map|unordered_set|vector', 'for|while', 'return'],
      javascript: ['Map|Set|\\{\\}', 'for|while', 'return'],
    },
  },
  {
    id: 'dsa-valid-brackets',
    title: 'Balanced Bracket Sequence',
    slug: 'balanced-bracket-sequence',
    category: 'Stacks and Queues',
    difficulty: 'Easy',
    companyTags: ['TCS', 'Infosys', 'Capgemini', 'Amazon'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Given a string `s` consisting of `(`, `)`, `{`, `}`, `[`, and `]`, determine whether every opening bracket is closed by the matching type in proper LIFO order.',
    examples: [
      { input: 's = "({[]})"', output: 'true' },
      { input: 's = "([)]"', output: 'false' },
    ],
    constraints: ['1 <= s.length <= 10^4'],
    hints: ['Push opening brackets onto a stack; pop and verify on every closing bracket.'],
    starterCode: {
      java: `import java.util.*;

class Solution {
    public boolean isValid(String s) {
        // TODO: Validate bracket nesting with a stack
        return false;
    }
}`,
      python: `def is_valid(s: str) -> bool:
    # TODO: Validate bracket nesting with a stack
    pass`,
      cpp: `#include <string>
#include <stack>
using namespace std;

class Solution {
public:
    bool isValid(string s) {
        // TODO: Validate bracket nesting
        return false;
    }
};`,
      javascript: `function isValid(s) {
  // TODO: Validate bracket nesting with a stack
  return false;
}`,
    },
    solutions: {
      java: `import java.util.*;

class Solution {
    public boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') stack.push(')');
            else if (c == '{') stack.push('}');
            else if (c == '[') stack.push(']');
            else if (stack.isEmpty() || stack.pop() != c) return false;
        }
        return stack.isEmpty();
    }
}`,
      python: `def is_valid(s: str) -> bool:
    pairs = {')': '(', '}': '{', ']': '['}
    stack = []
    for c in s:
        if c in pairs:
            if not stack or stack.pop() != pairs[c]:
                return False
        else:
            stack.append(c)
    return not stack`,
      cpp: `#include <string>
#include <stack>
using namespace std;

class Solution {
public:
    bool isValid(string s) {
        stack<char> st;
        for (char c : s) {
            if (c == '(') st.push(')');
            else if (c == '{') st.push('}');
            else if (c == '[') st.push(']');
            else {
                if (st.empty() || st.top() != c) return false;
                st.pop();
            }
        }
        return st.empty();
    }
};`,
      javascript: `function isValid(s) {
  const pairs = { ')': '(', '}': '{', ']': '[' };
  const stack = [];
  for (const c of s) {
    if (pairs[c]) {
      if (stack.pop() !== pairs[c]) return false;
    } else {
      stack.push(c);
    }
  }
  return stack.length === 0;
}`,
    },
    solutionExplanation:
      'A stack naturally tracks the most recent unclosed opening bracket. Push expected closing brackets and compare upon encountering a closer.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    testCases: [
      { input: '"({[]})"', expectedOutput: 'true', isSample: true },
      { input: '"([)]"', expectedOutput: 'false', isSample: true },
      { input: '"((("', expectedOutput: 'false' },
    ],
    requiredPatterns: {
      java: ['Stack|Deque|ArrayDeque', 'for', 'return'],
      python: ['append|pop', 'for', 'return'],
      cpp: ['stack|vector', 'for', 'return'],
      javascript: ['push|pop', 'for', 'return'],
    },
  },
  {
    id: 'dsa-rotated-binary-search',
    title: 'Search in Rotated Sorted Array',
    slug: 'search-rotated-sorted-array',
    category: 'Binary Search',
    difficulty: 'Medium',
    companyTags: ['Google', 'Microsoft', 'Amazon', 'Deloitte'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'An ascending array of distinct integers has been rotated at an unknown pivot. Given `nums` and `target`, return the index of `target` in `O(log n)` time, or `-1` if absent.',
    examples: [
      { input: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 0', output: '4' },
      { input: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 3', output: '-1' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'All elements are distinct.'],
    hints: ['At any midpoint `mid`, at least one half (`[low..mid]` or `[mid..high]`) is strictly sorted.'],
    starterCode: {
      java: `class Solution {
    public int searchRotated(int[] nums, int target) {
        // TODO: O(log n) binary search in rotated array
        return -1;
    }
}`,
      python: `def search_rotated(nums: list[int], target: int) -> int:
    # TODO: O(log n) binary search in rotated array
    pass`,
      cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int searchRotated(vector<int>& nums, int target) {
        // TODO: O(log n) binary search
        return -1;
    }
};`,
      javascript: `function searchRotated(nums, target) {
  // TODO: O(log n) binary search in rotated array
  return -1;
}`,
    },
    solutions: {
      java: `class Solution {
    public int searchRotated(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }
}`,
      python: `def search_rotated(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1`,
      cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int searchRotated(vector<int>& nums, int target) {
        int lo = 0, hi = (int)nums.size() - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }
};`,
      javascript: `function searchRotated(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}`,
    },
    solutionExplanation:
      'Identify which half around `mid` is monotonically increasing, test if `target` lies within that sorted range, and discard the other half.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    testCases: [
      { input: '[4,5,6,7,0,1,2], target=0', expectedOutput: '4', isSample: true },
      { input: '[4,5,6,7,0,1,2], target=3', expectedOutput: '-1', isSample: true },
      { input: '[1], target=1', expectedOutput: '0' },
    ],
    requiredPatterns: {
      java: ['while', 'mid', 'return'],
      python: ['while', 'mid', 'return'],
      cpp: ['while', 'mid', 'return'],
      javascript: ['while', 'mid', 'return'],
    },
  },
  {
    id: 'dsa-reverse-linked-list',
    title: 'Reverse Singly Linked List',
    slug: 'reverse-singly-linked-list',
    category: 'Linked Lists',
    difficulty: 'Easy',
    companyTags: ['TCS', 'Wipro', 'HCLTech', 'Amazon'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Given the `head` of a singly linked list, reverse the pointer direction of all nodes in-place and return the new head.',
    examples: [
      { input: 'head = 1 -> 2 -> 3 -> 4 -> null', output: '4 -> 3 -> 2 -> 1 -> null' },
    ],
    constraints: ['0 <= number of nodes <= 5000'],
    hints: ['Keep three references: `prev`, `curr`, and `next`.'],
    starterCode: {
      java: `class Solution {
    public ListNode reverseList(ListNode head) {
        // TODO: Reverse pointers iteratively
        return null;
    }
}`,
      python: `def reverse_list(head):
    # TODO: Reverse pointers iteratively
    pass`,
      cpp: `class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        // TODO: Reverse pointers iteratively
        return nullptr;
    }
};`,
      javascript: `function reverseList(head) {
  // TODO: Reverse pointers iteratively
  return null;
}`,
    },
    solutions: {
      java: `class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null, curr = head;
        while (curr != null) {
            ListNode next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }
        return prev;
    }
}`,
      python: `def reverse_list(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev`,
      cpp: `class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        ListNode* curr = head;
        while (curr) {
            ListNode* nxt = curr->next;
            curr->next = prev;
            prev = curr;
            curr = nxt;
        }
        return prev;
    }
};`,
      javascript: `function reverseList(head) {
  let prev = null, curr = head;
  while (curr) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev;
}`,
    },
    solutionExplanation:
      'Iteratively rewire `curr.next = prev` after saving `curr.next`, advancing both `prev` and `curr` until `curr` reaches null.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    testCases: [
      { input: '1->2->3->4', expectedOutput: '4->3->2->1', isSample: true },
      { input: 'empty', expectedOutput: 'null', isSample: true },
    ],
    requiredPatterns: {
      java: ['while', 'next', 'return'],
      python: ['while', 'next', 'return'],
      cpp: ['while', 'next', 'return'],
      javascript: ['while', 'next', 'return'],
    },
  },
  {
    id: 'dsa-merge-intervals',
    title: 'Merge Overlapping Schedules',
    slug: 'merge-overlapping-schedules',
    category: 'Searching and Sorting',
    difficulty: 'Medium',
    companyTags: ['Google', 'Amazon', 'LTIMindtree', 'Tech Mahindra'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Given an array of meeting intervals `[start, end]`, merge all overlapping intervals and return an array of non-overlapping intervals sorted by start time.',
    examples: [
      { input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]' },
    ],
    constraints: ['1 <= intervals.length <= 10^4'],
    hints: ['Sort intervals by start time first, then merge greedily with the last interval in your result list.'],
    starterCode: {
      java: `import java.util.*;

class Solution {
    public int[][] mergeIntervals(int[][] intervals) {
        // TODO: Sort and merge overlapping intervals
        return new int[][]{};
    }
}`,
      python: `def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    # TODO: Sort and merge overlapping intervals
    pass`,
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

class Solution {
public:
    vector<vector<int>> mergeIntervals(vector<vector<int>>& intervals) {
        // TODO: Sort and merge
        return {};
    }
};`,
      javascript: `function mergeIntervals(intervals) {
  // TODO: Sort and merge overlapping intervals
  return [];
}`,
    },
    solutions: {
      java: `import java.util.*;

class Solution {
    public int[][] mergeIntervals(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> merged = new ArrayList<>();
        for (int[] curr : intervals) {
            if (merged.isEmpty() || merged.get(merged.size() - 1)[1] < curr[0]) {
                merged.add(curr);
            } else {
                merged.get(merged.size() - 1)[1] = Math.max(merged.get(merged.size() - 1)[1], curr[1]);
            }
        }
        return merged.toArray(new int[merged.size()][]);
    }
}`,
      python: `def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda x: x[0])
    merged = []
    for start, end in intervals:
        if not merged or merged[-1][1] < start:
            merged.append([start, end])
        else:
            merged[-1][1] = max(merged[-1][1], end)
    return merged`,
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

class Solution {
public:
    vector<vector<int>> mergeIntervals(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end());
        vector<vector<int>> merged;
        for (auto& curr : intervals) {
            if (merged.empty() || merged.back()[1] < curr[0]) merged.push_back(curr);
            else merged.back()[1] = max(merged.back()[1], curr[1]);
        }
        return merged;
    }
};`,
      javascript: `function mergeIntervals(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [start, end] of intervals) {
    if (!merged.length || merged[merged.length - 1][1] < start) {
      merged.push([start, end]);
    } else {
      merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], end);
    }
  }
  return merged;
}`,
    },
    solutionExplanation:
      'Sorting by start time ensures any overlapping intervals appear consecutively. Compare each interval’s start with the previous merged interval’s end.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    testCases: [
      { input: '[[1,3],[2,6],[8,10],[15,18]]', expectedOutput: '[[1,6],[8,10],[15,18]]', isSample: true },
      { input: '[[1,4],[4,5]]', expectedOutput: '[[1,5]]', isSample: true },
    ],
    requiredPatterns: {
      java: ['sort', 'for', 'return'],
      python: ['sort', 'for', 'return'],
      cpp: ['sort', 'for', 'return'],
      javascript: ['sort', 'for', 'return'],
    },
  },
  {
    id: 'dsa-container-water',
    title: 'Maximum Water Reservoir',
    slug: 'maximum-water-reservoir',
    category: 'Two Pointers',
    difficulty: 'Medium',
    companyTags: ['Amazon', 'Google', 'Microsoft', 'Accenture'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Given an array `heights` where each element represents a vertical wall at index `i`, choose two walls that together with the x-axis hold the maximum amount of water.',
    examples: [{ input: 'heights = [1,8,6,2,5,4,8,3,7]', output: '49' }],
    constraints: ['2 <= heights.length <= 10^5'],
    hints: ['Start pointers at both ends and move the pointer pointing to the shorter wall inward.'],
    starterCode: {
      java: `class Solution {
    public int maxArea(int[] heights) {
        // TODO: Two-pointer approach
        return 0;
    }
}`,
      python: `def max_area(heights: list[int]) -> int:
    # TODO: Two-pointer approach
    pass`,
      cpp: `#include <vector>
using namespace std;
class Solution {
public:
    int maxArea(vector<int>& heights) {
        // TODO: Two-pointer approach
        return 0;
    }
};`,
      javascript: `function maxArea(heights) {
  // TODO: Two-pointer approach
  return 0;
}`,
    },
    solutions: {
      java: `class Solution {
    public int maxArea(int[] heights) {
        int l = 0, r = heights.length - 1, best = 0;
        while (l < r) {
            best = Math.max(best, Math.min(heights[l], heights[r]) * (r - l));
            if (heights[l] < heights[r]) l++;
            else r--;
        }
        return best;
    }
}`,
      python: `def max_area(heights: list[int]) -> int:
    l, r, best = 0, len(heights) - 1, 0
    while l < r:
        best = max(best, min(heights[l], heights[r]) * (r - l))
        if heights[l] < heights[r]:
            l += 1
        else:
            r -= 1
    return best`,
      cpp: `#include <vector>
#include <algorithm>
using namespace std;
class Solution {
public:
    int maxArea(vector<int>& heights) {
        int l = 0, r = (int)heights.size() - 1, best = 0;
        while (l < r) {
            best = max(best, min(heights[l], heights[r]) * (r - l));
            if (heights[l] < heights[r]) l++;
            else r--;
        }
        return best;
    }
};`,
      javascript: `function maxArea(heights) {
  let l = 0, r = heights.length - 1, best = 0;
  while (l < r) {
    best = Math.max(best, Math.min(heights[l], heights[r]) * (r - l));
    if (heights[l] < heights[r]) l++;
    else r--;
  }
  return best;
}`,
    },
    solutionExplanation:
      'Moving the taller wall inward can never increase area because width shrinks while the limiting height cannot exceed the shorter wall. Always advance the shorter side.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    testCases: [
      { input: '[1,8,6,2,5,4,8,3,7]', expectedOutput: '49', isSample: true },
      { input: '[1,1]', expectedOutput: '1', isSample: true },
    ],
    requiredPatterns: {
      java: ['while', 'Math\\.min|Math\\.max', 'return'],
      python: ['while', 'min|max', 'return'],
      cpp: ['while', 'min|max', 'return'],
      javascript: ['while', 'Math\\.min|Math\\.max', 'return'],
    },
  },
  {
    id: 'dsa-group-anagrams',
    title: 'Frequency Key Grouping',
    slug: 'frequency-key-grouping',
    category: 'Hashing',
    difficulty: 'Medium',
    companyTags: ['Amazon', 'Deloitte', 'IBM', 'Infosys'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Given an array of lowercase strings `words`, group strings that are anagrams of each other into sublists.',
    examples: [{ input: 'words = ["eat","tea","tan","ate","nat","bat"]', output: '[["eat","tea","ate"],["tan","nat"],["bat"]]' }],
    constraints: ['1 <= words.length <= 10^4'],
    hints: ['Build a canonical key per word (sorted string or 26-count signature) and group via HashMap.'],
    starterCode: {
      java: `import java.util.*;
class Solution {
    public List<List<String>> groupWords(String[] words) {
        // TODO: Group anagrams using a HashMap
        return new ArrayList<>();
    }
}`,
      python: `def group_words(words: list[str]) -> list[list[str]]:
    # TODO: Group anagrams using a dictionary
    pass`,
      cpp: `#include <vector>
#include <string>
using namespace std;
class Solution {
public:
    vector<vector<string>> groupWords(vector<string>& words) {
        // TODO: Group anagrams
        return {};
    }
};`,
      javascript: `function groupWords(words) {
  // TODO: Group anagrams using a Map
  return [];
}`,
    },
    solutions: {
      java: `import java.util.*;
class Solution {
    public List<List<String>> groupWords(String[] words) {
        Map<String, List<String>> map = new HashMap<>();
        for (String w : words) {
            char[] arr = w.toCharArray();
            Arrays.sort(arr);
            String key = new String(arr);
            map.computeIfAbsent(key, k -> new ArrayList<>()).add(w);
        }
        return new ArrayList<>(map.values());
    }
}`,
      python: `from collections import defaultdict
def group_words(words: list[str]) -> list[list[str]]:
    groups = defaultdict(list)
    for w in words:
        groups[''.join(sorted(w))].append(w)
    return list(groups.values())`,
      cpp: `#include <vector>
#include <string>
#include <unordered_map>
#include <algorithm>
using namespace std;
class Solution {
public:
    vector<vector<string>> groupWords(vector<string>& words) {
        unordered_map<string, vector<string>> mp;
        for (auto& w : words) {
            string key = w;
            sort(key.begin(), key.end());
            mp[key].push_back(w);
        }
        vector<vector<string>> res;
        for (auto& kv : mp) res.push_back(kv.second);
        return res;
    }
};`,
      javascript: `function groupWords(words) {
  const map = new Map();
  for (const w of words) {
    const key = w.split('').sort().join('');
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(w);
  }
  return Array.from(map.values());
}`,
    },
    solutionExplanation:
      'Every anagram shares an identical sorted character signature (or 26-count tuple). Grouping by that signature places anagrams in the same bucket.',
    timeComplexity: 'O(n * k log k)',
    spaceComplexity: 'O(n * k)',
    testCases: [
      { input: '["eat","tea","tan","ate","nat","bat"]', expectedOutput: '3 groups', isSample: true },
    ],
    requiredPatterns: {
      java: ['Map|HashMap', 'for', 'return'],
      python: ['dict|defaultdict|\\{\\}', 'for', 'return'],
      cpp: ['unordered_map|map', 'for', 'return'],
      javascript: ['Map|\\{\\}', 'for', 'return'],
    },
  },
  {
    id: 'dsa-subsets-recursion',
    title: 'Generate All Power Subsets',
    slug: 'generate-power-subsets',
    category: 'Recursion',
    difficulty: 'Medium',
    companyTags: ['Microsoft', 'Google', 'Persistent Systems'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Given an array of unique integers `nums`, return all possible subsets (the power set) without duplicates.',
    examples: [{ input: 'nums = [1, 2, 3]', output: '[[],[1],[2],[3],[1,2],[1,3],[2,3],[1,2,3]]' }],
    constraints: ['1 <= nums.length <= 10'],
    hints: ['At each index, branch recursively: include `nums[i]` or skip `nums[i]`, backtracking after the call.'],
    starterCode: {
      java: `import java.util.*;
class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        // TODO: Backtracking power set
        return new ArrayList<>();
    }
}`,
      python: `def subsets(nums: list[int]) -> list[list[int]]:
    # TODO: Backtracking power set
    pass`,
      cpp: `#include <vector>
using namespace std;
class Solution {
public:
    vector<vector<int>> subsets(vector<int>& nums) {
        // TODO: Backtracking power set
        return {};
    }
};`,
      javascript: `function subsets(nums) {
  // TODO: Backtracking power set
  return [];
}`,
    },
    solutions: {
      java: `import java.util.*;
class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        backtrack(0, nums, new ArrayList<>(), res);
        return res;
    }
    private void backtrack(int idx, int[] nums, List<Integer> path, List<List<Integer>> res) {
        res.add(new ArrayList<>(path));
        for (int i = idx; i < nums.length; i++) {
            path.add(nums[i]);
            backtrack(i + 1, nums, path, res);
            path.remove(path.size() - 1);
        }
    }
}`,
      python: `def subsets(nums: list[int]) -> list[list[int]]:
    res = []
    def dfs(idx, path):
        res.append(path[:])
        for i in range(idx, len(nums)):
            path.append(nums[i])
            dfs(i + 1, path)
            path.pop()
    dfs(0, [])
    return res`,
      cpp: `#include <vector>
using namespace std;
class Solution {
public:
    void dfs(int idx, vector<int>& nums, vector<int>& path, vector<vector<int>>& res) {
        res.push_back(path);
        for (int i = idx; i < (int)nums.size(); i++) {
            path.push_back(nums[i]);
            dfs(i + 1, nums, path, res);
            path.pop_back();
        }
    }
    vector<vector<int>> subsets(vector<int>& nums) {
        vector<vector<int>> res;
        vector<int> path;
        dfs(0, nums, path, res);
        return res;
    }
};`,
      javascript: `function subsets(nums) {
  const res = [];
  function dfs(idx, path) {
    res.push([...path]);
    for (let i = idx; i < nums.length; i++) {
      path.push(nums[i]);
      dfs(i + 1, path);
      path.pop();
    }
  }
  dfs(0, []);
  return res;
}`,
    },
    solutionExplanation:
      'Explore all combinations using DFS backtracking, recording a snapshot of `path` at every recursion node.',
    timeComplexity: 'O(n * 2^n)',
    spaceComplexity: 'O(n)',
    testCases: [{ input: '[1,2,3]', expectedOutput: '8 subsets', isSample: true }],
    requiredPatterns: {
      java: ['for', 'add', 'return'],
      python: ['def|for', 'append', 'return'],
      cpp: ['push_back', 'for', 'return'],
      javascript: ['push', 'for', 'return'],
    },
  },
  {
    id: 'dsa-level-order-tree',
    title: 'Binary Tree Level-Order Traversal',
    slug: 'binary-tree-level-order',
    category: 'Trees',
    difficulty: 'Medium',
    companyTags: ['Amazon', 'Microsoft', 'Cognizant', 'Infosys'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Given the root of a binary tree, return the node values grouped level by level from top to bottom (left to right).',
    examples: [{ input: 'root = [3,9,20,null,null,15,7]', output: '[[3],[9,20],[15,7]]' }],
    constraints: ['0 <= nodes <= 2000'],
    hints: ['Use a Queue for Breadth-First Search (BFS) and process `queue.size()` nodes per level.'],
    starterCode: {
      java: `import java.util.*;
class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        // TODO: BFS level-order traversal
        return new ArrayList<>();
    }
}`,
      python: `from collections import deque
def level_order(root):
    # TODO: BFS level-order traversal
    pass`,
      cpp: `#include <vector>
#include <queue>
using namespace std;
class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        // TODO: BFS traversal
        return {};
    }
};`,
      javascript: `function levelOrder(root) {
  // TODO: BFS level-order traversal
  return [];
}`,
    },
    solutions: {
      java: `import java.util.*;
class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> q = new LinkedList<>();
        q.offer(root);
        while (!q.isEmpty()) {
            int size = q.size();
            List<Integer> level = new ArrayList<>();
            for (int i = 0; i < size; i++) {
                TreeNode node = q.poll();
                level.add(node.val);
                if (node.left != null) q.offer(node.left);
                if (node.right != null) q.offer(node.right);
            }
            res.add(level);
        }
        return res;
    }
}`,
      python: `from collections import deque
def level_order(root):
    if not root:
        return []
    res, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        res.append(level)
    return res`,
      cpp: `#include <vector>
#include <queue>
using namespace std;
class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        vector<vector<int>> res;
        if (!root) return res;
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            int sz = q.size();
            vector<int> level;
            while (sz--) {
                auto node = q.front(); q.pop();
                level.push_back(node->val);
                if (node->left) q.push(node->left);
                if (node->right) q.push(node->right);
            }
            res.push_back(level);
        }
        return res;
    }
};`,
      javascript: `function levelOrder(root) {
  if (!root) return [];
  const res = [], q = [root];
  while (q.length) {
    const size = q.length, level = [];
    for (let i = 0; i < size; i++) {
      const node = q.shift();
      level.push(node.val);
      if (node.left) q.push(node.left);
      if (node.right) q.push(node.right);
    }
    res.push(level);
  }
  return res;
}`,
    },
    solutionExplanation:
      'Snapshotting `q.size()` at the beginning of each loop iteration isolates exactly one depth level of the binary tree.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    testCases: [{ input: '[3,9,20,null,null,15,7]', expectedOutput: '[[3],[9,20],[15,7]]', isSample: true }],
    requiredPatterns: {
      java: ['Queue|LinkedList|Deque', 'while', 'return'],
      python: ['deque|while', 'left', 'return'],
      cpp: ['queue', 'while', 'return'],
      javascript: ['while', 'shift|left', 'return'],
    },
  },
  {
    id: 'dsa-validate-bst',
    title: 'Validate Binary Search Tree',
    slug: 'validate-bst',
    category: 'Binary Search Trees',
    difficulty: 'Medium',
    companyTags: ['Amazon', 'Google', 'Microsoft', 'IBM'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Determine if a given binary tree satisfies the strict Binary Search Tree invariant: all nodes in every left subtree are strictly smaller, and all nodes in every right subtree are strictly greater.',
    examples: [
      { input: 'root = [2,1,3]', output: 'true' },
      { input: 'root = [5,1,4,null,null,3,6]', output: 'false' },
    ],
    constraints: ['1 <= nodes <= 10^4', '-2^31 <= val <= 2^31 - 1'],
    hints: ['Pass `(minBound, maxBound)` recursively rather than checking only immediate children.'],
    starterCode: {
      java: `class Solution {
    public boolean isValidBST(TreeNode root) {
        // TODO: Range-bounded DFS validation
        return false;
    }
}`,
      python: `def is_valid_bst(root) -> bool:
    # TODO: Range-bounded DFS validation
    pass`,
      cpp: `class Solution {
public:
    bool isValidBST(TreeNode* root) {
        // TODO: Range-bounded DFS
        return false;
    }
};`,
      javascript: `function isValidBST(root) {
  // TODO: Range-bounded DFS validation
  return false;
}`,
    },
    solutions: {
      java: `class Solution {
    public boolean isValidBST(TreeNode root) {
        return check(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }
    private boolean check(TreeNode node, long low, long high) {
        if (node == null) return true;
        if (node.val <= low || node.val >= high) return false;
        return check(node.left, low, node.val) && check(node.right, node.val, high);
    }
}`,
      python: `def is_valid_bst(root) -> bool:
    def check(node, low, high):
        if not node:
            return True
        if not (low < node.val < high):
            return False
        return check(node.left, low, node.val) and check(node.right, node.val, high)
    return check(root, float('-inf'), float('inf'))`,
      cpp: `#include <climits>
class Solution {
public:
    bool check(TreeNode* node, long long low, long long high) {
        if (!node) return true;
        if (node->val <= low || node->val >= high) return false;
        return check(node->left, low, node->val) && check(node->right, node->val, high);
    }
    bool isValidBST(TreeNode* root) {
        return check(root, LLONG_MIN, LLONG_MAX);
    }
};`,
      javascript: `function isValidBST(root) {
  function check(node, low, high) {
    if (!node) return true;
    if (node.val <= low || node.val >= high) return false;
    return check(node.left, low, node.val) && check(node.right, node.val, high);
  }
  return check(root, -Infinity, Infinity);
}`,
    },
    solutionExplanation:
      'Every node must stay within an inherited open interval `(low, high)`. Use 64-bit bounds in Java/C++ to handle 32-bit integer edge values.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    testCases: [
      { input: '[2,1,3]', expectedOutput: 'true', isSample: true },
      { input: '[5,1,4,null,null,3,6]', expectedOutput: 'false', isSample: true },
    ],
    requiredPatterns: {
      java: ['left', 'right', 'return'],
      python: ['left', 'right', 'return'],
      cpp: ['left', 'right', 'return'],
      javascript: ['left', 'right', 'return'],
    },
  },
  {
    id: 'dsa-islands-graph',
    title: 'Connected Grid Regions',
    slug: 'connected-grid-regions',
    category: 'Graphs',
    difficulty: 'Medium',
    companyTags: ['Amazon', 'Google', 'Microsoft', 'Uber'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Given an `m x n` binary grid where `1` represents land and `0` represents water, count the total number of distinct 4-directionally connected land regions.',
    examples: [{ input: 'grid = [["1","1","0"],["1","0","0"],["0","0","1"]]', output: '2' }],
    constraints: ['1 <= m, n <= 300'],
    hints: ['Run DFS or BFS whenever you encounter an unvisited `1`, marking connected cells as visited.'],
    starterCode: {
      java: `class Solution {
    public int countRegions(char[][] grid) {
        // TODO: Count connected components with DFS/BFS
        return 0;
    }
}`,
      python: `def count_regions(grid: list[list[str]]) -> int:
    # TODO: Count connected components with DFS/BFS
    pass`,
      cpp: `#include <vector>
using namespace std;
class Solution {
public:
    int countRegions(vector<vector<char>>& grid) {
        // TODO: Count connected components
        return 0;
    }
};`,
      javascript: `function countRegions(grid) {
  // TODO: Count connected components with DFS/BFS
  return 0;
}`,
    },
    solutions: {
      java: `class Solution {
    public int countRegions(char[][] grid) {
        int count = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                if (grid[r][c] == '1') {
                    count++;
                    dfs(grid, r, c);
                }
            }
        }
        return count;
    }
    private void dfs(char[][] g, int r, int c) {
        if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return;
        g[r][c] = '0';
        dfs(g, r + 1, c); dfs(g, r - 1, c);
        dfs(g, r, c + 1); dfs(g, r, c - 1);
    }
}`,
      python: `def count_regions(grid: list[list[str]]) -> int:
    rows, cols, count = len(grid), len(grid[0]), 0
    def dfs(r, c):
        if r < 0 or c < 0 or r >= rows or c >= cols or grid[r][c] != '1':
            return
        grid[r][c] = '0'
        dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1)
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == '1':
                count += 1
                dfs(r, c)
    return count`,
      cpp: `#include <vector>
using namespace std;
class Solution {
public:
    void dfs(vector<vector<char>>& g, int r, int c) {
        if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size() || g[r][c] != '1') return;
        g[r][c] = '0';
        dfs(g, r + 1, c); dfs(g, r - 1, c); dfs(g, r, c + 1); dfs(g, r, c - 1);
    }
    int countRegions(vector<vector<char>>& grid) {
        int count = 0;
        for (int r = 0; r < (int)grid.size(); r++)
            for (int c = 0; c < (int)grid[0].size(); c++)
                if (grid[r][c] == '1') { count++; dfs(grid, r, c); }
        return count;
    }
};`,
      javascript: `function countRegions(grid) {
  let count = 0;
  function dfs(r, c) {
    if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] !== '1') return;
    grid[r][c] = '0';
    dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);
  }
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === '1') { count++; dfs(r, c); }
    }
  }
  return count;
}`,
    },
    solutionExplanation:
      'Flood-fill each newly discovered land cell with DFS/BFS so each connected component is counted exactly once.',
    timeComplexity: 'O(m * n)',
    spaceComplexity: 'O(m * n)',
    testCases: [{ input: '3x3 grid with 2 regions', expectedOutput: '2', isSample: true }],
    requiredPatterns: {
      java: ['for', 'grid\\[', 'return'],
      python: ['for', 'grid\\[', 'return'],
      cpp: ['for', 'grid\\[', 'return'],
      javascript: ['for', 'grid\\[', 'return'],
    },
  },
  {
    id: 'dsa-coin-change-dp',
    title: 'Minimum Coin Denomination Count',
    slug: 'minimum-coin-count',
    category: 'Dynamic Programming',
    difficulty: 'Hard',
    companyTags: ['Google', 'Amazon', 'Microsoft', 'Deloitte'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Given an array of coin denominations `coins` and a total `amount`, return the fewest number of coins needed to form `amount`. Return `-1` if no combination can make that amount.',
    examples: [
      { input: 'coins = [1, 2, 5], amount = 11', output: '3', explanation: '5 + 5 + 1 = 11.' },
      { input: 'coins = [2], amount = 3', output: '-1' },
    ],
    constraints: ['1 <= coins.length <= 12', '0 <= amount <= 10^4'],
    hints: ['Define `dp[x]` as the minimum coins needed to reach sum `x`, initialized to `amount + 1`.'],
    starterCode: {
      java: `import java.util.*;
class Solution {
    public int minCoins(int[] coins, int amount) {
        // TODO: Bottom-up dynamic programming
        return -1;
    }
}`,
      python: `def min_coins(coins: list[int], amount: int) -> int:
    # TODO: Bottom-up dynamic programming
    pass`,
      cpp: `#include <vector>
using namespace std;
class Solution {
public:
    int minCoins(vector<int>& coins, int amount) {
        // TODO: Bottom-up DP
        return -1;
    }
};`,
      javascript: `function minCoins(coins, amount) {
  // TODO: Bottom-up dynamic programming
  return -1;
}`,
    },
    solutions: {
      java: `import java.util.*;
class Solution {
    public int minCoins(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++) {
            for (int c : coins) {
                if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
}`,
      python: `def min_coins(coins: list[int], amount: int) -> int:
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return -1 if dp[amount] > amount else dp[amount]`,
      cpp: `#include <vector>
#include <algorithm>
using namespace std;
class Solution {
public:
    int minCoins(vector<int>& coins, int amount) {
        vector<int> dp(amount + 1, amount + 1);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++)
            for (int c : coins)
                if (c <= a) dp[a] = min(dp[a], dp[a - c] + 1);
        return dp[amount] > amount ? -1 : dp[amount];
    }
};`,
      javascript: `function minCoins(coins, amount) {
  const dp = new Array(amount + 1).fill(amount + 1);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    }
  }
  return dp[amount] > amount ? -1 : dp[amount];
}`,
    },
    solutionExplanation:
      'Bottom-up 1D DP computes the optimal coin count for every sub-amount from 1 to `amount` using the recurrence `dp[a] = min(dp[a], dp[a - c] + 1)`.',
    timeComplexity: 'O(amount * coins.length)',
    spaceComplexity: 'O(amount)',
    testCases: [
      { input: 'coins=[1,2,5], amount=11', expectedOutput: '3', isSample: true },
      { input: 'coins=[2], amount=3', expectedOutput: '-1', isSample: true },
    ],
    requiredPatterns: {
      java: ['dp', 'for', 'return'],
      python: ['dp', 'for', 'return'],
      cpp: ['dp', 'for', 'return'],
      javascript: ['dp', 'for', 'return'],
    },
  },
  {
    id: 'dsa-activity-selection',
    title: 'Maximum Non-Overlapping Tasks',
    slug: 'max-non-overlapping-tasks',
    category: 'Greedy Algorithms',
    difficulty: 'Easy',
    companyTags: ['Infosys', 'Wipro', 'Capgemini', 'Accenture'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Given tasks with `[start, end]` timestamps, return the maximum number of non-overlapping tasks a single worker can complete.',
    examples: [{ input: 'tasks = [[1,3],[2,4],[3,5],[0,6],[5,7]]', output: '3' }],
    constraints: ['1 <= tasks.length <= 10^5'],
    hints: ['Sort tasks by earliest finish time and greedily select every task that starts on or after the last chosen finish time.'],
    starterCode: {
      java: `import java.util.*;
class Solution {
    public int maxTasks(int[][] tasks) {
        // TODO: Greedy earliest-finish selection
        return 0;
    }
}`,
      python: `def max_tasks(tasks: list[list[int]]) -> int:
    # TODO: Greedy earliest-finish selection
    pass`,
      cpp: `#include <vector>
#include <algorithm>
using namespace std;
class Solution {
public:
    int maxTasks(vector<vector<int>>& tasks) {
        // TODO: Greedy selection
        return 0;
    }
};`,
      javascript: `function maxTasks(tasks) {
  // TODO: Greedy earliest-finish selection
  return 0;
}`,
    },
    solutions: {
      java: `import java.util.*;
class Solution {
    public int maxTasks(int[][] tasks) {
        Arrays.sort(tasks, (a, b) -> Integer.compare(a[1], b[1]));
        int count = 0, lastEnd = Integer.MIN_VALUE;
        for (int[] t : tasks) {
            if (t[0] >= lastEnd) {
                count++;
                lastEnd = t[1];
            }
        }
        return count;
    }
}`,
      python: `def max_tasks(tasks: list[list[int]]) -> int:
    tasks.sort(key=lambda t: t[1])
    count, last_end = 0, float('-inf')
    for s, e in tasks:
        if s >= last_end:
            count += 1
            last_end = e
    return count`,
      cpp: `#include <vector>
#include <algorithm>
#include <climits>
using namespace std;
class Solution {
public:
    int maxTasks(vector<vector<int>>& tasks) {
        sort(tasks.begin(), tasks.end(), [](auto& a, auto& b){ return a[1] < b[1]; });
        int count = 0, lastEnd = INT_MIN;
        for (auto& t : tasks) {
            if (t[0] >= lastEnd) { count++; lastEnd = t[1]; }
        }
        return count;
    }
};`,
      javascript: `function maxTasks(tasks) {
  tasks.sort((a, b) => a[1] - b[1]);
  let count = 0, lastEnd = -Infinity;
  for (const [s, e] of tasks) {
    if (s >= lastEnd) { count++; lastEnd = e; }
  }
  return count;
}`,
    },
    solutionExplanation:
      'Choosing the activity that finishes earliest always leaves the maximum remaining timeline for future tasks.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(1)',
    testCases: [{ input: '[[1,3],[2,4],[3,5],[0,6],[5,7]]', expectedOutput: '3', isSample: true }],
    requiredPatterns: {
      java: ['sort', 'for', 'return'],
      python: ['sort', 'for', 'return'],
      cpp: ['sort', 'for', 'return'],
      javascript: ['sort', 'for', 'return'],
    },
  },
  {
    id: 'dsa-single-unique-xor',
    title: 'Single Unpaired Number',
    slug: 'single-unpaired-number',
    category: 'Bit Manipulation',
    difficulty: 'Easy',
    companyTags: ['TCS', 'HCLTech', 'Tech Mahindra', 'LTIMindtree'],
    sourceLabel: 'PrepAI Original Practice Problem',
    statement:
      'Every element in an integer array `nums` appears exactly twice except for one unique element. Find and return that single element in `O(n)` time and `O(1)` extra space.',
    examples: [{ input: 'nums = [4, 1, 2, 1, 2]', output: '4' }],
    constraints: ['1 <= nums.length <= 3 * 10^4'],
    hints: ['Recall bitwise XOR properties: `a ^ a = 0` and `a ^ 0 = a`.'],
    starterCode: {
      java: `class Solution {
    public int singleNumber(int[] nums) {
        // TODO: Use bitwise XOR
        return 0;
    }
}`,
      python: `def single_number(nums: list[int]) -> int:
    # TODO: Use bitwise XOR
    pass`,
      cpp: `#include <vector>
using namespace std;
class Solution {
public:
    int singleNumber(vector<int>& nums) {
        // TODO: Use bitwise XOR
        return 0;
    }
};`,
      javascript: `function singleNumber(nums) {
  // TODO: Use bitwise XOR
  return 0;
}`,
    },
    solutions: {
      java: `class Solution {
    public int singleNumber(int[] nums) {
        int acc = 0;
        for (int n : nums) acc ^= n;
        return acc;
    }
}`,
      python: `def single_number(nums: list[int]) -> int:
    acc = 0
    for n in nums:
        acc ^= n
    return acc`,
      cpp: `#include <vector>
using namespace std;
class Solution {
public:
    int singleNumber(vector<int>& nums) {
        int acc = 0;
        for (int n : nums) acc ^= n;
        return acc;
    }
};`,
      javascript: `function singleNumber(nums) {
  let acc = 0;
  for (const n of nums) acc ^= n;
  return acc;
}`,
    },
    solutionExplanation:
      'XOR is commutative and associative. All paired integers cancel out to 0, leaving only the unpaired value.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    testCases: [
      { input: '[4,1,2,1,2]', expectedOutput: '4', isSample: true },
      { input: '[9]', expectedOutput: '9', isSample: true },
    ],
    requiredPatterns: {
      java: ['\\^', 'for', 'return'],
      python: ['\\^', 'for', 'return'],
      cpp: ['\\^', 'for', 'return'],
      javascript: ['\\^', 'for', 'return'],
    },
  },
];
