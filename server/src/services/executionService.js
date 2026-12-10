import env from '../config/env.js';

const PISTON_LANGUAGE_MAP = {
  javascript: { language: 'javascript', version: '18.15.0' },
  python: { language: 'python', version: '3.10.0' },
};

const JUDGE0_LANGUAGE_IDS = {
  javascript: 93, // Node.js 18
  python: 71, // Python 3
};

function buildJsHarness({ code, functionName, testCases }) {
  const serializedCases = JSON.stringify(
    testCases.map((tc, idx) => ({
      index: idx,
      inputArgs: tc.inputArgs,
      expectedOutput: tc.expectedOutput,
      displayInput: tc.displayInput,
      displayExpected: tc.displayExpected,
      isHidden: Boolean(tc.isHidden),
    }))
  );

  return `
const __userLogs = [];
const __origLog = console.log;
console.log = (...args) => {
  __userLogs.push(args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' '));
};

${code}

(function __runHarness() {
  const cases = ${serializedCases};
  const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const results = [];
  const start = Date.now();

  if (typeof ${functionName} !== 'function') {
    process.stdout.write('___PREPFORGE_ERR___:' + JSON.stringify({ message: 'Function ${functionName} is not defined.' }));
    return;
  }

  for (const tc of cases) {
    try {
      const clonedArgs = JSON.parse(JSON.stringify(tc.inputArgs));
      const actual = ${functionName}(...clonedArgs);
      const passed = deepEq(actual, tc.expectedOutput);
      results.push({
        index: tc.index,
        passed,
        displayInput: tc.isHidden ? 'Hidden' : tc.displayInput,
        expectedOutput: tc.isHidden ? 'Hidden' : tc.displayExpected,
        actualOutput: tc.isHidden ? (passed ? 'Passed' : 'Wrong Answer') : JSON.stringify(actual),
        hidden: tc.isHidden,
        error: ''
      });
    } catch (err) {
      results.push({
        index: tc.index,
        passed: false,
        displayInput: tc.isHidden ? 'Hidden' : tc.displayInput,
        expectedOutput: tc.isHidden ? 'Hidden' : tc.displayExpected,
        actualOutput: '',
        hidden: tc.isHidden,
        error: err && err.message ? err.message : String(err)
      });
    }
  }

  const runtimeMs = Date.now() - start;
  process.stdout.write('___PREPFORGE_RESULTS___:' + JSON.stringify({
    runtimeMs,
    stdout: __userLogs.slice(0, 20).join('\\n'),
    results
  }));
})();
`;
}

function buildPythonHarness({ code, functionName, testCases }) {
  const serializedCases = JSON.stringify(
    testCases.map((tc, idx) => ({
      index: idx,
      inputArgs: tc.inputArgs,
      expectedOutput: tc.expectedOutput,
      displayInput: tc.displayInput,
      displayExpected: tc.displayExpected,
      isHidden: Boolean(tc.isHidden),
    }))
  );

  return `
import json, time, io, contextlib

${code}

def __run_harness():
    cases = json.loads(${JSON.stringify(serializedCases)})
    fn = globals().get(${JSON.stringify(functionName)})
    if not callable(fn):
        print("___PREPFORGE_ERR___:" + json.dumps({"message": "Function ${functionName} is not defined."}))
        return

    results = []
    stdout_lines = []
    start = time.time()

    for tc in cases:
        buf = io.StringIO()
        try:
            args = json.loads(json.dumps(tc["inputArgs"]))
            with contextlib.redirect_stdout(buf):
                actual = fn(*args)
            if buf.getvalue():
                stdout_lines.append(buf.getvalue().strip())
            passed = json.dumps(actual, sort_keys=True) == json.dumps(tc["expectedOutput"], sort_keys=True)
            results.append({
                "index": tc["index"],
                "passed": passed,
                "displayInput": "Hidden" if tc["isHidden"] else tc["displayInput"],
                "expectedOutput": "Hidden" if tc["isHidden"] else tc["displayExpected"],
                "actualOutput": ("Passed" if passed else "Wrong Answer") if tc["isHidden"] else json.dumps(actual),
                "hidden": tc["isHidden"],
                "error": ""
            })
        except Exception as exc:
            results.append({
                "index": tc["index"],
                "passed": False,
                "displayInput": "Hidden" if tc["isHidden"] else tc["displayInput"],
                "expectedOutput": "Hidden" if tc["isHidden"] else tc["displayExpected"],
                "actualOutput": "",
                "hidden": tc["isHidden"],
                "error": str(exc)
            })

    runtime_ms = int((time.time() - start) * 1000)
    print("___PREPFORGE_RESULTS___:" + json.dumps({
        "runtimeMs": runtime_ms,
        "stdout": "\\n".join(stdout_lines[:20]),
        "results": results
    }))

__run_harness()
`;
}

function parseSandboxOutput(stdout = '', stderr = '') {
  const errMarker = '___PREPFORGE_ERR___:';
  const resMarker = '___PREPFORGE_RESULTS___:';

  if (stdout.includes(errMarker)) {
    const raw = stdout.split(errMarker)[1].trim();
    const parsed = JSON.parse(raw);
    return {
      status: 'Runtime Error',
      passedCount: 0,
      totalCount: 0,
      runtimeMs: 0,
      stdout: '',
      stderr: parsed.message || stderr,
      testCaseResults: [],
    };
  }

  if (stdout.includes(resMarker)) {
    const raw = stdout.split(resMarker)[1].trim();
    const parsed = JSON.parse(raw);
    const results = parsed.results || [];
    const passedCount = results.filter((r) => r.passed).length;
    const totalCount = results.length;
    const hasRuntimeErr = results.some((r) => r.error);

    let status = 'Wrong Answer';
    if (totalCount > 0 && passedCount === totalCount) {
      status = 'Accepted';
    } else if (hasRuntimeErr && passedCount === 0) {
      status = 'Runtime Error';
    }

    return {
      status,
      passedCount,
      totalCount,
      runtimeMs: parsed.runtimeMs || 0,
      stdout: parsed.stdout || '',
      stderr: stderr || '',
      testCaseResults: results,
    };
  }

  return {
    status: stderr ? 'Runtime Error' : 'Wrong Answer',
    passedCount: 0,
    totalCount: 0,
    runtimeMs: 0,
    stdout,
    stderr: stderr || 'No test harness output produced.',
    testCaseResults: [],
  };
}

/**
 * Executes student code strictly inside an isolated external sandbox API (Piston or Judge0 CE).
 * Never executes student code inside the Express Node.js process.
 */
export async function executeInSandbox({ language, code, functionName, testCases }) {
  const harnessSource =
    language === 'python'
      ? buildPythonHarness({ code, functionName, testCases })
      : buildJsHarness({ code, functionName, testCases });

  if (env.sandboxProvider === 'judge0') {
    const langId = JUDGE0_LANGUAGE_IDS[language] || 93;
    const headers = { 'Content-Type': 'application/json' };
    if (env.sandboxApiKey) {
      headers['X-Auth-Token'] = env.sandboxApiKey;
      headers['X-RapidAPI-Key'] = env.sandboxApiKey;
    }

    const res = await fetch(
      `${env.sandboxApiUrl.replace(/\/$/, '')}/submissions?base64_encoded=false&wait=true`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          language_id: langId,
          source_code: harnessSource,
          cpu_time_limit: 3,
        }),
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!res.ok) {
      throw new Error(`Sandbox service returned HTTP ${res.status}`);
    }

    const data = await res.json();
    if (data.status?.id === 5) {
      return {
        status: 'Time Limit Exceeded',
        passedCount: 0,
        totalCount: testCases.length,
        runtimeMs: 3000,
        stdout: data.stdout || '',
        stderr: 'Time Limit Exceeded',
        testCaseResults: [],
      };
    }

    return parseSandboxOutput(data.stdout || '', data.stderr || data.compile_output || '');
  }

  // Default: Piston v2 HTTP API
  const langCfg = PISTON_LANGUAGE_MAP[language] || PISTON_LANGUAGE_MAP.javascript;
  const headers = { 'Content-Type': 'application/json' };
  if (env.sandboxApiKey) {
    headers.Authorization = `Bearer ${env.sandboxApiKey}`;
  }

  const res = await fetch(`${env.sandboxApiUrl.replace(/\/$/, '')}/execute`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      language: langCfg.language,
      version: langCfg.version,
      files: [{ content: harnessSource }],
      run_timeout: 3000,
      compile_timeout: 5000,
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    throw new Error(`Sandbox service returned HTTP ${res.status}`);
  }

  const data = await res.json();
  const run = data.run || {};

  if (run.signal === 'SIGKILL' || run.code === 137) {
    return {
      status: 'Time Limit Exceeded',
      passedCount: 0,
      totalCount: testCases.length,
      runtimeMs: 3000,
      stdout: run.stdout || '',
      stderr: run.stderr || 'Execution timed out in sandbox.',
      testCaseResults: [],
    };
  }

  if (data.compile && data.compile.code !== 0) {
    return {
      status: 'Compilation Error',
      passedCount: 0,
      totalCount: testCases.length,
      runtimeMs: 0,
      stdout: '',
      stderr: data.compile.stderr || 'Compilation failed.',
      testCaseResults: [],
    };
  }

  return parseSandboxOutput(run.stdout || '', run.stderr || '');
}
