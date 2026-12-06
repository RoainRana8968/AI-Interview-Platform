// buildRunnables.js — lives in your frontend, NOT in MongoDB

export const BUILD_RUNNABLES = {
  'two-sum': {
    python: (code, testCases) => `
${code}

test_cases = ${JSON.stringify(testCases)}
for i, tc in enumerate(test_cases):
    result = twoSum(tc['nums'], tc['target'])
    expected = tc['expected']
    status = 'PASS' if result == expected else 'FAIL'
    print(f"{status} | got {result}")
`,
    javascript: (code, testCases) => `
${code}

const testCases = ${JSON.stringify(testCases)};
testCases.forEach(tc => {
  const result = twoSum(tc.nums, tc.target);
  const status = JSON.stringify(result) === JSON.stringify(tc.expected) ? 'PASS' : 'FAIL';
  console.log(\`\${status} | got \${JSON.stringify(result)}\`);
});
`,
    java: (code, testCases) => `
import java.util.*;

public class Main {
${code}

  public static void main(String[] args) {
    Main sol = new Main();
    int[][] testInputs = { ${testCases.map(tc => `{${tc.nums.join(',')}}`).join(', ')} };
    int[] targets = { ${testCases.map(tc => tc.target).join(', ')} };
    int[][] expected = { ${testCases.map(tc => `{${tc.expected.join(',')}}`).join(', ')} };

    for (int i = 0; i < testInputs.length; i++) {
      int[] result = sol.twoSum(testInputs[i], targets[i]);
      boolean pass = Arrays.equals(result, expected[i]);
      System.out.println((pass ? "PASS" : "FAIL") + " | got " + Arrays.toString(result));
    }
  }
}
`,
  },
  // ... one entry per problem
}