import { exec } from 'child_process';
import { promisify } from 'util';
import type { CheckResult, Finding } from '../types.js';

const execAsync = promisify(exec);

/**
 * Run ESLint analysis on project
 * Detects: unused variables, redundant types, non-exhaustive switches
 */
export async function runESLintCheck(projectRoot: string): Promise<CheckResult> {
  const startTime = Date.now();

  try {
    if (!isESLintInstalled()) {
      return {
        type: 'eslint',
        status: 'skipped',
        findings: [],
        executionTime: Date.now() - startTime,
        error: 'ESLint not installed. Install with: npm install --save-dev eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin',
      };
    }

    const output = await executeESLint(projectRoot);
    const findings = parseESLintOutput(output, projectRoot);

    return {
      type: 'eslint',
      status: 'success',
      findings,
      executionTime: Date.now() - startTime,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      type: 'eslint',
      status: 'failure',
      findings: [],
      executionTime: Date.now() - startTime,
      error: `ESLint check failed: ${message}`,
    };
  }
}

/**
 * Check if ESLint is installed
 */
function isESLintInstalled(): boolean {
  try {
    require.resolve('eslint');
    return true;
  } catch {
    return false;
  }
}

/**
 * Execute ESLint and capture JSON output
 */
async function executeESLint(projectRoot: string): Promise<ESLintResult[]> {
  try {
    const { stdout } = await execAsync(
      'npx eslint . --format json --max-warnings 999999 2>/dev/null || true',
      { cwd: projectRoot, maxBuffer: 10 * 1024 * 1024, shell: '/bin/bash' }
    );

    if (!stdout) return [];
    return JSON.parse(stdout);
  } catch (error: any) {
    // ESLint exits with code 1 if it finds issues, but still outputs JSON
    if (error.stdout) {
      try {
        return JSON.parse(error.stdout);
      } catch {
        return [];
      }
    }
    throw error;
  }
}

/**
 * Parse ESLint JSON output into standardized Finding format
 */
function parseESLintOutput(results: ESLintResult[], projectRoot: string): Finding[] {
  const findings: Finding[] = [];

  for (const result of results) {
    for (const message of result.messages) {
      const finding: Finding = {
        category: mapESLintRuleToCategory(message.ruleId),
        severity: message.severity === 2 ? 'error' : 'warning',
        file: result.filePath.replace(projectRoot + '/', '').replace(projectRoot, ''),
        line: message.line,
        column: message.column,
        message: message.message,
        fixable: message.fix !== undefined,
        suggestion: message.suggestions?.[0]?.desc,
        source: 'eslint',
        rule: message.ruleId || 'unknown',
      };

      findings.push(finding);
    }
  }

  return findings;
}

/**
 * Map ESLint rule IDs to our standardized Finding categories
 */
function mapESLintRuleToCategory(ruleId: string | null): Finding['category'] {
  if (!ruleId) return 'unused-var';

  // Unused variables and parameters
  if (
    ruleId.includes('no-unused-vars') ||
    ruleId === '@typescript-eslint/no-unused-vars'
  ) {
    return 'unused-var';
  }

  // Union exhaustiveness checking
  if (ruleId === '@typescript-eslint/switch-exhaustiveness-check') {
    return 'union-issue';
  }

  // Redundant types
  if (ruleId.includes('no-redundant-type-constituents')) {
    return 'redundant-type';
  }

  // Default fallback
  return 'unused-var';
}

/**
 * ESLint JSON report result
 */
interface ESLintResult {
  filePath: string;
  messages: ESLintMessage[];
  suppressedMessages?: ESLintMessage[];
  errorCount: number;
  warningCount: number;
}

/**
 * ESLint message (issue found)
 */
interface ESLintMessage {
  ruleId: string | null;
  severity: 1 | 2;
  message: string;
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  fix?: {
    range: [number, number];
    text: string;
  };
  suggestions?: Array<{
    desc: string;
    fix: {
      range: [number, number];
      text: string;
    };
  }>;
}
