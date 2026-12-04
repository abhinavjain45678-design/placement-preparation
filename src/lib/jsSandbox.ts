import type { CodingTestCase } from '../types/index';

/**
 * Splits a top-level comma-separated argument string (e.g. `nums=[2,7,11,15], target=9`)
 * while respecting nested brackets/braces and quoted strings.
 */
export function splitTopLevelAssignments(input: string): string[] {
  const parts: string[] = [];
  let current = '';
  let depth = 0;
  let inQuote: '"' | "'" | null = null;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (inQuote) {
      current += ch;
      if (ch === inQuote && input[i - 1] !== '\\') {
        inQuote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      inQuote = ch;
      current += ch;
      continue;
    }
    if (ch === '[' || ch === '{' || ch === '(') depth++;
    else if (ch === ']' || ch === '}' || ch === ')') depth = Math.max(0, depth - 1);

    if (ch === ',' && depth === 0) {
      if (current.trim()) parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function parseJsonLiteral(raw: string): { ok: boolean; value: unknown } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, value: undefined };

  // Convert single-quoted string literals like 'abc' to JSON double-quoted strings safely
  const normalized =
    trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2
      ? JSON.stringify(trimmed.slice(1, -1))
      : trimmed
          .replace(/\bTrue\b/g, 'true')
          .replace(/\bFalse\b/g, 'false')
          .replace(/\bNone\b/g, 'null')
          .replace(/'([^'\\]*)'/g, '"$1"');

  try {
    return { ok: true, value: JSON.parse(normalized) };
  } catch {
    return { ok: false, value: undefined };
  }
}

/**
 * Parses strings like `nums=[2,7,11,15], target=9` into `[[2,7,11,15], 9]`.
 * Returns null if any segment cannot be parsed as a JSON value (e.g. linked-list/tree shorthand).
 */
export function parseTestCaseArgs(input: string): unknown[] | null {
  const segments = splitTopLevelAssignments(input);
  if (segments.length === 0) return null;

  const args: unknown[] = [];
  for (const seg of segments) {
    const eqIdx = seg.indexOf('=');
    const valStr = eqIdx >= 0 ? seg.slice(eqIdx + 1).trim() : seg.trim();
    const parsed = parseJsonLiteral(valStr);
    if (!parsed.ok) return null;
    args.push(parsed.value);
  }
  return args;
}

export function normalizeOutputString(value: unknown): string {
  if (typeof value === 'string') {
    const parsed = parseJsonLiteral(value);
    if (parsed.ok) return JSON.stringify(parsed.value);
    return value.trim();
  }
  return JSON.stringify(value);
}

export function outputsMatch(actual: unknown, expectedOutput: string): boolean {
  const expectedParsed = parseJsonLiteral(expectedOutput);
  if (expectedParsed.ok) {
    return JSON.stringify(actual) === JSON.stringify(expectedParsed.value);
  }
  return String(actual).trim() === expectedOutput.trim();
}

export function extractJsFunctionName(starterCode: string): string | null {
  const match = starterCode.match(/function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/);
  return match ? match[1] : null;
}

export interface JsSandboxCaseResult {
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  note: string;
}

export interface JsSandboxRunResult {
  executed: boolean;
  status: 'Accepted' | 'Needs Review' | 'Failed Checks';
  passedTests: number;
  totalTests: number;
  feedback: string;
  runtimeMs: number;
  caseResults: JsSandboxCaseResult[];
}

/**
 * Executes JavaScript solutions in an isolated zero-DOM Blob Web Worker with network APIs disabled
 * and a hard 1500ms timeout. Returns `{ executed: false }` if the test cases use non-JSON structures
 * (like tree/linked-list notation) so the caller can fall back cleanly to server AI evaluation.
 */
export async function runJsInIsolatedWorker(params: {
  code: string;
  starterCode: string;
  testCases: CodingTestCase[];
  customInput?: string;
}): Promise<JsSandboxRunResult | null> {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return null;
  }

  const fnName = extractJsFunctionName(params.starterCode);
  if (!fnName) return null;

  const preparedCases: { input: string; expectedOutput: string; args: unknown[]; isCustom?: boolean }[] = [];
  for (const tc of params.testCases) {
    const args = parseTestCaseArgs(tc.input);
    if (!args) return null; // Non-JSON notation (e.g. linked list / tree), let AI evaluator trace it
    preparedCases.push({ input: tc.input, expectedOutput: tc.expectedOutput, args });
  }

  if (params.customInput && params.customInput.trim()) {
    const customArgs = parseTestCaseArgs(params.customInput.trim());
    if (customArgs) {
      preparedCases.push({
        input: params.customInput.trim(),
        expectedOutput: '(Custom Input)',
        args: customArgs,
        isCustom: true,
      });
    }
  }

  const workerSource = `
    // Disable network & external loading APIs inside the worker sandbox
    try { self.fetch = undefined; } catch {}
    try { self.XMLHttpRequest = undefined; } catch {}
    try { self.WebSocket = undefined; } catch {}
    try { self.importScripts = undefined; } catch {}

    self.onmessage = function(ev) {
      const { code, fnName, cases } = ev.data;
      const start = Date.now();
      try {
        const factory = new Function(code + "\\n; return typeof " + fnName + " === 'function' ? " + fnName + " : null;");
        const fn = factory();
        if (typeof fn !== 'function') {
          self.postMessage({ ok: false, error: 'Function "' + fnName + '" was not found in your code.' });
          return;
        }
        const results = cases.map((c) => {
          try {
            const clonedArgs = JSON.parse(JSON.stringify(c.args));
            const out = fn.apply(null, clonedArgs);
            return { ok: true, output: out };
          } catch (err) {
            return { ok: false, error: err && err.message ? String(err.message) : String(err) };
          }
        });
        self.postMessage({ ok: true, results, runtimeMs: Math.max(1, Date.now() - start) });
      } catch (err) {
        self.postMessage({ ok: false, error: err && err.message ? String(err.message) : String(err) });
      }
    };
  `;

  const blob = new Blob([workerSource], { type: 'application/javascript' });
  const url = URL.createObjectURL(blob);

  return new Promise((resolve) => {
    const worker = new Worker(url);
    let settled = false;

    const cleanup = () => {
      if (!settled) {
        settled = true;
        worker.terminate();
        URL.revokeObjectURL(url);
      }
    };

    const timer = window.setTimeout(() => {
      cleanup();
      resolve({
        executed: true,
        status: 'Failed Checks',
        passedTests: 0,
        totalTests: params.testCases.length,
        feedback: 'Execution timed out after 1500ms (check for an infinite loop or exponential recursion).',
        runtimeMs: 1500,
        caseResults: params.testCases.map((tc) => ({
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          actualOutput: 'Timeout (>1500ms)',
          passed: false,
          note: 'Time Limit Exceeded',
        })),
      });
    }, 1500);

    worker.onmessage = (ev) => {
      window.clearTimeout(timer);
      cleanup();
      const data = ev.data;
      if (!data?.ok) {
        resolve({
          executed: true,
          status: 'Failed Checks',
          passedTests: 0,
          totalTests: params.testCases.length,
          feedback: `Runtime / Syntax Error: ${data?.error || 'Could not execute code.'}`,
          runtimeMs: 1,
          caseResults: params.testCases.map((tc) => ({
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            actualOutput: String(data?.error || 'Error'),
            passed: false,
            note: 'Execution error',
          })),
        });
        return;
      }

      const caseResults: JsSandboxCaseResult[] = preparedCases.map((c, idx) => {
        const res = data.results[idx];
        if (!res?.ok) {
          return {
            input: c.input,
            expectedOutput: c.expectedOutput,
            actualOutput: `Error: ${res?.error || 'Runtime error'}`,
            passed: false,
            note: 'Threw exception',
          };
        }
        const actualStr = res.output === undefined ? 'undefined' : JSON.stringify(res.output);
        if (c.isCustom) {
          return {
            input: c.input,
            expectedOutput: '(Custom Input)',
            actualOutput: actualStr,
            passed: true,
            note: 'Custom test executed',
          };
        }
        const passed = outputsMatch(res.output, c.expectedOutput);
        return {
          input: c.input,
          expectedOutput: c.expectedOutput,
          actualOutput: actualStr,
          passed,
          note: passed ? 'Output matched' : `Expected ${c.expectedOutput}, got ${actualStr}`,
        };
      });

      const standardCases = caseResults.filter((_, idx) => !preparedCases[idx].isCustom);
      const passedCount = standardCases.filter((c) => c.passed).length;
      const totalTests = standardCases.length;
      const status =
        passedCount === totalTests
          ? 'Accepted'
          : passedCount > 0
            ? 'Needs Review'
            : 'Failed Checks';

      resolve({
        executed: true,
        status,
        passedTests: passedCount,
        totalTests,
        feedback:
          status === 'Accepted'
            ? `All ${totalTests}/${totalTests} test cases passed in isolated JavaScript sandbox (${data.runtimeMs}ms).`
            : `${passedCount}/${totalTests} test cases passed in isolated JavaScript sandbox. Inspect mismatched outputs below.`,
        runtimeMs: data.runtimeMs,
        caseResults,
      });
    };

    worker.onerror = (err) => {
      window.clearTimeout(timer);
      cleanup();
      resolve({
        executed: true,
        status: 'Failed Checks',
        passedTests: 0,
        totalTests: params.testCases.length,
        feedback: `JavaScript Sandbox Error: ${err.message || 'Syntax error in code.'}`,
        runtimeMs: 1,
        caseResults: params.testCases.map((tc) => ({
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          actualOutput: err.message || 'Syntax Error',
          passed: false,
          note: 'Worker error',
        })),
      });
    };

    worker.postMessage({
      code: params.code,
      fnName,
      cases: preparedCases.map((c) => ({ args: c.args })),
    });
  });
}
