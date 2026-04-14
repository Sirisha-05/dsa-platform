import { db, Problem } from './db';

export function seedProblems() {
  const existing = db.getProblems();
  if (existing.length > 0) return;

  const problems: Problem[] = [
    {
      id: 'p1',
      dayNumber: 1,
      title: 'Two Sum',
      difficulty: 'Easy',
      tags: ['Array', 'Hash Map'],
      description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have **exactly one solution**, and you may not use the same element twice.\n\nYou can return the answer in any order.`,
      examples: [
        { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'nums[0] + nums[1] == 9, we return [0, 1].' },
        { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
        { input: 'nums = [3,3], target = 6', output: '[0,1]' },
      ],
      constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', 'Only one valid answer exists.'],
      solution: {
        python: `def twoSum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in seen:\n            return [seen[complement], i]\n        seen[num] = i\n    return []\n\nprint(twoSum([2,7,11,15], 9))`,
        javascript: `function twoSum(nums, target) {\n    const seen = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const complement = target - nums[i];\n        if (seen.has(complement)) return [seen.get(complement), i];\n        seen.set(nums[i], i);\n    }\n    return [];\n}\nconsole.log(twoSum([2,7,11,15], 9));`,
        java: `import java.util.*;\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        HashMap<Integer, Integer> seen = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int complement = target - nums[i];\n            if (seen.containsKey(complement)) return new int[]{seen.get(complement), i};\n            seen.put(nums[i], i);\n        }\n        return new int[]{};\n    }\n    public static void main(String[] args) {\n        System.out.println(Arrays.toString(new Solution().twoSum(new int[]{2,7,11,15}, 9)));\n    }\n}`,
        cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nvector<int> twoSum(vector<int>& nums, int target) {\n    unordered_map<int,int> seen;\n    for (int i = 0; i < nums.size(); i++) {\n        int c = target - nums[i];\n        if (seen.count(c)) return {seen[c], i};\n        seen[nums[i]] = i;\n    }\n    return {};\n}\nint main() {\n    vector<int> v = {2,7,11,15};\n    auto r = twoSum(v, 9);\n    for (int x : r) cout << x << " ";\n}`,
        explanation: `## Hash Map Approach\n\n**Time:** O(n) | **Space:** O(n)\n\nFor each number, check if its complement (target - num) is already stored. If yes, return both indices. Otherwise store current number with its index.\n\n**Why O(n)?** Hash map lookup is O(1), done n times = O(n) total.`,
      },
      starterCode: {
        python: `def twoSum(nums, target):\n    # Write your solution here\n    pass\n\nprint(twoSum([2,7,11,15], 9))  # Expected: [0, 1]`,
        javascript: `function twoSum(nums, target) {\n    // Write your solution here\n}\nconsole.log(twoSum([2, 7, 11, 15], 9)); // Expected: [0, 1]`,
        java: `import java.util.*;\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{};\n    }\n    public static void main(String[] args) {\n        System.out.println(Arrays.toString(new Solution().twoSum(new int[]{2,7,11,15}, 9)));\n    }\n}`,
        cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nvector<int> twoSum(vector<int>& nums, int target) {\n    // Write your solution here\n    return {};\n}\nint main() {\n    vector<int> v={2,7,11,15};\n    auto r=twoSum(v,9);\n    for(int x:r) cout<<x<<" ";\n}`,
      },
      visualization: {
        description: 'Watch how the hash map builds up as we find the complement.',
        steps: [
          { lineNumber: 1, description: 'Initialize empty hash map seen = {}', variables: { seen: '{}', i: '-', complement: '-' }, memoryBytes: 56, callStack: ['twoSum'], language: 'python' },
          { lineNumber: 2, description: 'i=0, num=2 → complement = 9-2 = 7. 7 not in seen → store seen[2]=0', variables: { seen: '{2:0}', i: '0', num: '2', complement: '7' }, memoryBytes: 128, callStack: ['twoSum'], language: 'python' },
          { lineNumber: 3, description: 'i=1, num=7 → complement = 9-7 = 2. ✅ 2 IS in seen!', variables: { seen: '{2:0}', i: '1', num: '7', complement: '2' }, memoryBytes: 136, callStack: ['twoSum'], language: 'python' },
          { lineNumber: 4, description: 'Return [seen[2], 1] = [0, 1] 🎉', variables: { seen: '{2:0}', result: '[0, 1]' }, memoryBytes: 136, callStack: ['twoSum', 'return [0,1]'], language: 'python' },
        ],
      },
      notes: `## 📝 Notes\n\n### Key Insight:\nUse a hash map to avoid O(n²) brute force.\n\n### Common Mistakes:\n- Using nested loops (too slow)\n- Using same element twice\n\n### Interview Tip:\nAlways mention brute force first, then optimize!`,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'p2',
      dayNumber: 2,
      title: 'Valid Parentheses',
      difficulty: 'Easy',
      tags: ['Stack', 'String'],
      description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is **valid**.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket.`,
      examples: [
        { input: 's = "()"', output: 'true' },
        { input: 's = "()[]{}"', output: 'true' },
        { input: 's = "(]"', output: 'false' },
      ],
      constraints: ['1 <= s.length <= 10^4', "s consists of '()[]{}'"],
      solution: {
        python: `def isValid(s):\n    stack = []\n    mapping = {')': '(', '}': '{', ']': '['}\n    for char in s:\n        if char in mapping:\n            top = stack.pop() if stack else '#'\n            if mapping[char] != top:\n                return False\n        else:\n            stack.append(char)\n    return not stack\n\nprint(isValid("()"))    # True\nprint(isValid("(]"))    # False`,
        javascript: `function isValid(s) {\n    const stack = [];\n    const map = {')':'(', '}':'{', ']':'['};\n    for (const c of s) {\n        if (c in map) {\n            if (stack.pop() !== map[c]) return false;\n        } else stack.push(c);\n    }\n    return stack.length === 0;\n}\nconsole.log(isValid("()"));   // true\nconsole.log(isValid("(]"));   // false`,
        java: `import java.util.*;\nclass Solution {\n    public boolean isValid(String s) {\n        Stack<Character> stack = new Stack<>();\n        for (char c : s.toCharArray()) {\n            if (c=='(') stack.push(')');\n            else if (c=='{') stack.push('}');\n            else if (c=='[') stack.push(']');\n            else if (stack.isEmpty() || stack.pop()!=c) return false;\n        }\n        return stack.isEmpty();\n    }\n    public static void main(String[] a) {\n        System.out.println(new Solution().isValid("()"));\n    }\n}`,
        cpp: `#include <iostream>\n#include <stack>\n#include <string>\nusing namespace std;\nbool isValid(string s) {\n    stack<char> st;\n    for (char c : s) {\n        if (c=='('||c=='{'||c=='[') st.push(c);\n        else {\n            if (st.empty()) return false;\n            char t=st.top(); st.pop();\n            if ((c==')'&&t!='(')||(c=='}'&&t!='{')||(c==']'&&t!='[')) return false;\n        }\n    }\n    return st.empty();\n}\nint main() { cout << isValid("()") << endl; }`,
        explanation: `## Stack Approach\n\n**Time:** O(n) | **Space:** O(n)\n\nPush opening brackets. For closing brackets, pop and verify match. Empty stack at end means valid.\n\n**Why stack?** LIFO perfectly models nested bracket matching.`,
      },
      starterCode: {
        python: `def isValid(s):\n    # Your solution here\n    pass\n\nprint(isValid("()"))      # True\nprint(isValid("()[]{}"))  # True\nprint(isValid("(]"))      # False`,
        javascript: `function isValid(s) {\n    // Your solution here\n}\nconsole.log(isValid("()"));      // true\nconsole.log(isValid("(]"));      // false`,
        java: `import java.util.*;\nclass Solution {\n    public boolean isValid(String s) {\n        // Your solution here\n        return false;\n    }\n    public static void main(String[] a) {\n        System.out.println(new Solution().isValid("()"));\n    }\n}`,
        cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nbool isValid(string s) {\n    // Your solution here\n    return false;\n}\nint main() { cout << isValid("()") << endl; }`,
      },
      visualization: {
        description: 'Watch the stack grow and shrink as brackets are matched.',
        steps: [
          { lineNumber: 1, description: 'Initialize empty stack', variables: { stack: '[]', char: '-' }, memoryBytes: 64, callStack: ['isValid'], language: 'python' },
          { lineNumber: 2, description: 'char = "(" → opening, push to stack', variables: { stack: '["("]', char: '(' }, memoryBytes: 96, callStack: ['isValid'], language: 'python' },
          { lineNumber: 3, description: 'char = "[" → opening, push to stack', variables: { stack: '["(","["]', char: '[' }, memoryBytes: 128, callStack: ['isValid'], language: 'python' },
          { lineNumber: 4, description: 'char = "]" → closing. Pop "[". mapping["]"="[". ✅ Match!', variables: { stack: '["("]', char: ']' }, memoryBytes: 96, callStack: ['isValid'], language: 'python' },
          { lineNumber: 5, description: 'char = ")" → closing. Pop "(". mapping[")"]="(". ✅ Match!', variables: { stack: '[]', char: ')' }, memoryBytes: 64, callStack: ['isValid'], language: 'python' },
          { lineNumber: 6, description: 'Stack empty → return True ✅', variables: { stack: '[]', result: 'True' }, memoryBytes: 48, callStack: ['isValid', 'return True'], language: 'python' },
        ],
      },
      notes: `## 📝 Notes\n\n### Stack Pattern:\nWhenever you see "matching pairs" or "nested structures" → think Stack!\n\n### Common Mistakes:\n- Not checking if stack is empty before popping\n- Forgetting to verify stack is empty at end\n\n### Interview Tip:\nThis tests LIFO understanding. Practice explaining why stack is the right choice.`,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'p3',
      dayNumber: 3,
      title: 'Best Time to Buy and Sell Stock',
      difficulty: 'Easy',
      tags: ['Array', 'Greedy'],
      description: `You are given an array \`prices\` where \`prices[i]\` is the price of a given stock on the \`i-th\` day.\n\nYou want to maximize your profit by choosing a **single day** to buy one stock and choosing a **different day in the future** to sell that stock.\n\nReturn the maximum profit you can achieve. If you cannot achieve any profit, return \`0\`.`,
      examples: [
        { input: 'prices = [7,1,5,3,6,4]', output: '5', explanation: 'Buy on day 2 (price=1) and sell on day 5 (price=6), profit = 5.' },
        { input: 'prices = [7,6,4,3,1]', output: '0', explanation: 'Prices only decrease. No profit possible.' },
      ],
      constraints: ['1 <= prices.length <= 10^5', '0 <= prices[i] <= 10^4'],
      solution: {
        python: `def maxProfit(prices):\n    min_price = float('inf')\n    max_profit = 0\n    for price in prices:\n        if price < min_price:\n            min_price = price\n        elif price - min_price > max_profit:\n            max_profit = price - min_price\n    return max_profit\n\nprint(maxProfit([7,1,5,3,6,4]))  # 5`,
        javascript: `function maxProfit(prices) {\n    let minPrice = Infinity, maxProfit = 0;\n    for (const price of prices) {\n        if (price < minPrice) minPrice = price;\n        else if (price - minPrice > maxProfit) maxProfit = price - minPrice;\n    }\n    return maxProfit;\n}\nconsole.log(maxProfit([7,1,5,3,6,4])); // 5`,
        java: `class Solution {\n    public int maxProfit(int[] prices) {\n        int minPrice = Integer.MAX_VALUE, maxProfit = 0;\n        for (int price : prices) {\n            if (price < minPrice) minPrice = price;\n            else if (price - minPrice > maxProfit) maxProfit = price - minPrice;\n        }\n        return maxProfit;\n    }\n    public static void main(String[] a) {\n        System.out.println(new Solution().maxProfit(new int[]{7,1,5,3,6,4}));\n    }\n}`,
        cpp: `#include <iostream>\n#include <vector>\n#include <climits>\nusing namespace std;\nint maxProfit(vector<int>& prices) {\n    int minP = INT_MAX, maxP = 0;\n    for (int p : prices) {\n        if (p < minP) minP = p;\n        else if (p - minP > maxP) maxP = p - minP;\n    }\n    return maxP;\n}\nint main() {\n    vector<int> v={7,1,5,3,6,4};\n    cout << maxProfit(v) << endl;\n}`,
        explanation: `## Greedy One-Pass Approach\n\n**Time:** O(n) | **Space:** O(1) ← optimal!\n\nTrack the minimum price seen so far. At each day, check if selling today gives best profit.\n\n**Key:** Update min before computing profit → never sell before buying.`,
      },
      starterCode: {
        python: `def maxProfit(prices):\n    # Your solution here\n    pass\n\nprint(maxProfit([7,1,5,3,6,4]))  # 5\nprint(maxProfit([7,6,4,3,1]))    # 0`,
        javascript: `function maxProfit(prices) {\n    // Your solution here\n}\nconsole.log(maxProfit([7,1,5,3,6,4])); // 5`,
        java: `class Solution {\n    public int maxProfit(int[] prices) {\n        // Your solution here\n        return 0;\n    }\n    public static void main(String[] a) {\n        System.out.println(new Solution().maxProfit(new int[]{7,1,5,3,6,4}));\n    }\n}`,
        cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint maxProfit(vector<int>& prices) {\n    // Your solution here\n    return 0;\n}\nint main() {\n    vector<int> v={7,1,5,3,6,4};\n    cout << maxProfit(v) << endl;\n}`,
      },
      visualization: {
        description: 'Watch min_price and max_profit update as we scan each price.',
        steps: [
          { lineNumber: 1, description: 'Initialize: min_price=∞, max_profit=0', variables: { min_price: '∞', max_profit: '0', price: '-' }, memoryBytes: 48, callStack: ['maxProfit'], language: 'python' },
          { lineNumber: 2, description: 'price=7. 7 < ∞ → min_price=7', variables: { min_price: '7', max_profit: '0', price: '7' }, memoryBytes: 56, callStack: ['maxProfit'], language: 'python' },
          { lineNumber: 3, description: 'price=1. 1 < 7 → min_price=1', variables: { min_price: '1', max_profit: '0', price: '1' }, memoryBytes: 56, callStack: ['maxProfit'], language: 'python' },
          { lineNumber: 4, description: 'price=5. profit=5-1=4 > 0 → max_profit=4', variables: { min_price: '1', max_profit: '4', price: '5' }, memoryBytes: 56, callStack: ['maxProfit'], language: 'python' },
          { lineNumber: 5, description: 'price=6. profit=6-1=5 > 4 → max_profit=5 🎉', variables: { min_price: '1', max_profit: '5', price: '6' }, memoryBytes: 56, callStack: ['maxProfit'], language: 'python' },
          { lineNumber: 6, description: 'Return max_profit=5 ✅', variables: { min_price: '1', max_profit: '5', result: '5' }, memoryBytes: 48, callStack: ['maxProfit', 'return 5'], language: 'python' },
        ],
      },
      notes: `## 📝 Notes\n\n### Greedy Pattern:\nAt every step, make the locally optimal choice (sell at highest price after lowest buy).\n\n### Space Optimization:\nO(1) space is possible! No extra arrays needed.\n\n### Companies:\nAmazon, Google, Facebook, Microsoft — very frequently asked!\n\n### Follow-ups:\n- Buy/sell multiple times? (Day 4)\n- With cooldown? (Day 10)`,
      createdAt: new Date().toISOString(),
    },
  ];

  db.saveProblems(problems);
}
