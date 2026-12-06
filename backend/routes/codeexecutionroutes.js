const express = require('express');
const router = express.Router();

const {
  LANGUAGE_IDS,
  normalizeLanguage,
  getLanguageId,
} = require('../services/languages');

const { getProblemSignature } = require('../services/problemSignatures');
const { buildGenericRunnable } = require('../services/genericrunnable');

const JUDGE0_API_URL = (
  process.env.JUDGE0_API_URL || 'https://judge0-ce.p.rapidapi.com'
).replace(/\/$/, '');
const JUDGE0_API_KEY = process.env.JUDGE0_API_KEY;
const JUDGE0_API_HOST =
  process.env.JUDGE0_API_HOST || 'judge0-ce.p.rapidapi.com';
const MAX_TEST_CASES = 20;
const MAX_CODE_LENGTH = 100_000;
const EXECUTION_TIMEOUT_MS = 30_000;
const POLL_INTERVAL_MS = 500;

function encodeBase64(value) {
  return Buffer.from(String(value ?? ''), 'utf8').toString('base64');
}

function judge0Headers() {
  if (!JUDGE0_API_KEY) {
    throw new Error('JUDGE0_API_KEY is not configured on the server.');
  }

  return {
    'Content-Type': 'application/json',
    'X-RapidAPI-Key': JUDGE0_API_KEY,
    'X-RapidAPI-Host': JUDGE0_API_HOST,
  };
}

function sleep(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

async function readJson(response) {
  const text = await response.text();
  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

async function submitAndWait({ executableCode, languageId }) {
  // const submitUrl = `${JUDGE0_API_URL}/submissions?base64_encoded=true&wait=false`;
  const submitUrl = `${JUDGE0_API_URL}/submissions?base64_encoded=true&wait=false`;
  console.log(submitUrl);
  const submitResponse = await fetch(submitUrl, {
    method: 'POST',
    headers: judge0Headers(),
    body: JSON.stringify({
      language_id: languageId,
      source_code: encodeBase64(executableCode),
      stdin: encodeBase64(''),
    }),
  });

  const submitBody = await readJson(submitResponse);//will return token 
  if (!submitResponse.ok || !submitBody.token) {
    const error = new Error(
      submitBody.message || submitBody.error || 'Judge0 submission failed.'
    );
    error.status = submitResponse.status;
    error.details = submitBody;
    throw error;
  }

  const deadline = Date.now() + EXECUTION_TIMEOUT_MS;
  const resultUrl = `${JUDGE0_API_URL}/submissions/${encodeURIComponent(
    submitBody.token
  )}?base64_encoded=false&fields=*`;

  while (Date.now() < deadline) {
    await sleep(POLL_INTERVAL_MS);

    // checking result of token of code has been executed 
    const resultResponse = await fetch(resultUrl, {
      method: 'GET',
      headers: judge0Headers(),
    });
    const resultBody = await readJson(resultResponse);

    if (!resultResponse.ok) {
      const error = new Error(
        resultBody.message || resultBody.error || 'Judge0 polling failed.'
      );
      error.status = resultResponse.status;
      error.details = resultBody;
      throw error;
    }

    const statusId = Number(resultBody.status?.id);
    if (statusId !== 1 && statusId !== 2) {
      return resultBody;
    }
  }

  const timeoutError = new Error('Code execution timed out.');
  timeoutError.status = 504;
  throw timeoutError;
}


// async function executeCode({
//     executableCode,
//     stdin,
//     language,
//     versionIndex
// }) {

//     const response = await axios.post(
//         "https://api.jdoodle.com/v1/execute",
//         {
//             clientId: process.env.JDOODLE_CLIENT_ID,
//             clientSecret: process.env.JDOODLE_CLIENT_SECRET,
//             script: executableCode,
//             stdin: stdin || "",
//             language,
//             versionIndex,
//             compileOnly: false
//         },
//         {
//             headers: {
//                 "Content-Type": "application/json"
//             },
//             timeout: 30000
//         }
//     );

//     return response.data;
// }

function getJudge0Error(result) {
  return (
    result?.compile_output ||
    result?.stderr ||
    result?.message ||
    result?.error ||
    null
  );
}

function decodeHarnessValue(value) {
  if (typeof value !== 'string') return '';

  try {
    return Buffer.from(value, 'base64').toString('utf8');
  } catch {
    return value;
  }
}

function parseHarnessResults(stdout, testCases, judge0Status) {
  const records = new Map();
  const lines = String(stdout || '').split(/\r?\n/);
  const pattern = /^__RESULT__\|(\d+)\|(PASS|FAIL)\|(.*)$/;

  for (const line of lines) {
    const match = line.match(pattern);
    if (!match) continue;

    const index = Number(match[1]);
    if (!Number.isInteger(index) || index < 0 || index >= testCases.length) {
      continue;
    }
    if (records.has(index)) {
      throw new Error(`Duplicate harness result for test case ${index + 1}.`);
    }

    records.set(index, {
      index: index + 1,
      input: testCases[index],
      expected: testCases[index].expected,
      got: decodeHarnessValue(match[3]),
      passed: match[2] === 'PASS',
      status: judge0Status || null,
      error: null,
    });
  }

  return testCases.map((testCase, index) => {
    const result = records.get(index);
    if (result) return result;

    return {
      index: index + 1,
      input: testCase,
      expected: testCase.expected,
      got: '',
      passed: false,
      status: judge0Status || null,
      error: 'Harness did not emit a result for this test case.',
    };
  });
}

function buildExecutionFailure({
  problemSlug,
  language,
  languageId,
  testCases,
  status,
  error,
}) {
  return {
    success: false,
    problemSlug,
    language,
    languageId,
    results: testCases.map((testCase, index) => ({
      index: index + 1,
      input: testCase,
      expected: testCase.expected,
      got: '',
      passed: false,
      status: status || null,
      error,
    })),
  };
}

router.post('/execute', async (req, res) => {
  const { problemSlug, language, code, testCases } = req.body || {};

  if (typeof problemSlug !== 'string' || !problemSlug.trim()) {
    return res.status(400).json({ error: 'problemSlug is required.' });
  }
  if (typeof language !== 'string' || !language.trim()) {
    return res.status(400).json({ error: 'language is required.' });
  }
  if (typeof code !== 'string' || !code.trim()) {
    return res.status(400).json({ error: 'code must be a non-empty string.' });
  }
  if (code.length > MAX_CODE_LENGTH) {
    return res.status(413).json({
      error: `code exceeds the maximum length of ${MAX_CODE_LENGTH} characters.`,
    });
  }
  if (!Array.isArray(testCases) || testCases.length === 0) {
    return res.status(400).json({
      error: 'testCases must be a non-empty array.',
    });
  }
  if (testCases.length > MAX_TEST_CASES) {
    return res.status(400).json({
      error: `A maximum of ${MAX_TEST_CASES} test cases is allowed per request.`,
    });
  }

  let normalizedLanguage;
  let languageId;
  try {
    normalizedLanguage = normalizeLanguage(language);
    languageId = getLanguageId(normalizedLanguage);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }

  if (!languageId) {
    return res.status(400).json({
      error: `Unsupported language: ${language}`,
      supportedLanguages: Object.keys(LANGUAGE_IDS),
    });
  }

  const signature = getProblemSignature(problemSlug);
  if (!signature) {
    return res.status(400).json({
      error: `No execution signature configured for ${problemSlug}.`,
    });
  }
  if (signature.special) {
    return res.status(501).json({
      error: `This problem requires a special harness: ${signature.special}.`,
    });
  }

  try {
    const executableCode = buildGenericRunnable(
      normalizedLanguage,
      code,
      testCases,
      signature
    );


// const result = await executeCode({
//     executableCode,
//     stdin,
//     language: "java",
//     versionIndex: "0"
// });

// console.log(result.output);

    const judge0Result = await submitAndWait({ executableCode, languageId });
    const judge0Status = judge0Result.status || null;
    const executionError = getJudge0Error(judge0Result);

    if (Number(judge0Status?.id) !== 3) {
      return res.json(
        buildExecutionFailure({
          problemSlug,
          language: normalizedLanguage,
          languageId,
          testCases,
          status: judge0Status,
          error: executionError || 'Judge0 execution did not succeed.',
        })
      );
    }

    let results;
    try {
      results = parseHarnessResults(
        judge0Result.stdout,
        testCases,
        judge0Status
      );
    } catch (error) {
      return res.status(502).json({
        ...buildExecutionFailure({
          problemSlug,
          language: normalizedLanguage,
          languageId,
          testCases,
          status: judge0Status,
          error: error.message,
        }),
        stdout: judge0Result.stdout || '',
      });
    }

    return res.json({
      success: results.length > 0 && results.every(result => result.passed),
      problemSlug,
      language: normalizedLanguage,
      languageId,
      results,
    });
  } catch (error) {
    console.error('Judge0 execution error:', error.details || error.message);

    const status = Number.isInteger(error.status) ? error.status : 500;
    return res.status(status === 429 ? 429 : status >= 500 ? status : 500).json({
      error: error.message || 'Code execution failed.',
    });
  }
});

module.exports = router;
