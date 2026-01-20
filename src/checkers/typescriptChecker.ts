/**
 * TypeScript compiler integration for detecting type errors
 * Uses tsc to compile and collect diagnostics
 */

import { execSync } from 'child_process';
import type { CheckResult, Finding } from '../types.js';

interface TypeScriptError {
  file: string;
  line: number;
  column: number;
  code: number;
  message: string;
  severity: 'error' | 'warning';
}

/**
 * Run TypeScript type checking on a project
 */
export async function runTypeScriptCheck(projectRoot: string): Promise<CheckResult> {
  const startTime = Date.now();

  try {
    // Check if TypeScript is available
    if (!isTypeScriptInstalled()) {
      return {
        type: 'typescript',
        status: 'skipped',
        findings: [],
        executionTime: Date.now() - startTime,
        error: 'TypeScript not installed. Install with: npm install --save-dev typescript',
      };
    }

    // Run tsc and capture diagnostics
    const errors = await executeTypeScriptCheck(projectRoot);

    // Convert to findings
    const findings = parseTypeScriptErrors(errors);

    return {
      type: 'typescript',
      status: findings.length > 0 ? 'success' : 'success',
      findings,
      executionTime: Date.now() - startTime,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      type: 'typescript',
      status: 'failure',
      findings: [],
      executionTime: Date.now() - startTime,
      error: `TypeScript check failed: ${message}`,
    };
  }
}

/**
 * Check if TypeScript is installed
 */
function isTypeScriptInstalled(): boolean {
  try {
    execSync('npm list typescript 2>/dev/null', { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

/**
 * Execute TypeScript compiler and capture errors
 */
async function executeTypeScriptCheck(projectRoot: string): Promise<TypeScriptError[]> {
  try {
    // Run tsc with noEmit to check types without emitting
    // The command may exit with non-zero code if errors found
    execSync('npx tsc --noEmit 2>&1', {
      cwd: projectRoot,
      stdio: 'pipe',
    });

    // If we got here, no errors
    return [];
  } catch (error) {
    // Parse the error output
    const output =
      error instanceof Error && 'stdout' in error
        ? (error as NodeJS.ErrnoException & { stdout?: string }).stdout?.toString() ||
          (error as any).message
        : String(error);

    return parseTypeScriptOutput(output);
  }
}

/**
 * Parse TypeScript compiler output into structured errors
 * Format: file.ts:line:col - error TS1234: message
 */
function parseTypeScriptOutput(output: string): TypeScriptError[] {
  const errors: TypeScriptError[] = [];
  const lines = output.split('\n');

  for (const line of lines) {
    if (!line.trim()) continue;

    // Match TypeScript error format: file:line:col - error TSxxxx: message
    const match = line.match(/^(.+):(\d+):(\d+)\s*-\s*(error|warning)\s*TS(\d+):\s*(.+)$/);

    if (match) {
      const [, file, lineStr, colStr, severity, code, message] = match;

      errors.push({
        file,
        line: parseInt(lineStr, 10),
        column: parseInt(colStr, 10),
        code: parseInt(code, 10),
        message,
        severity: (severity as 'error' | 'warning') || 'error',
      });
    }
  }

  return errors;
}

/**
 * Convert TypeScript errors to standardized Finding format
 */
function parseTypeScriptErrors(errors: TypeScriptError[]): Finding[] {
  return errors
    .map((error) => {
      // Map common TypeScript error codes
      const category = mapTypeScriptErrorCode(error.code);

      return {
        category,
        severity: error.severity === 'error' ? 'error' : 'warning',
        file: error.file,
        line: error.line,
        column: error.column,
        message: error.message,
        fixable: isTypeScriptFixable(),
        suggestion: getTypeScriptSuggestion(error.code),
        source: 'typescript',
        rule: `TS${error.code}`,
      } as Finding;
    })
    .filter(
      (f) =>
        // Filter to only type-related errors that are relevant to dead code
        f.rule !== 'TS6133' && // "is declared but never used" - covered by other tools
        f.rule !== 'TS6138' // "are declared but never used" - covered by other tools
    );
}

/**
 * Map TypeScript error code to dead code category
 */
function mapTypeScriptErrorCode(code: number): Finding['category'] {
  // 6133: variable declared but never used
  // 6138: variables never used
  // 7006: parameter never used
  // 18004: type never used
  // 2304: name not found
  // 2307: cannot find module

  if (code === 6133 || code === 6138) return 'unused-var';
  if (code === 7006) return 'unused-param';
  if (code === 18004) return 'unused-export';
  if (code === 2304 || code === 2307) return 'type-error';

  return 'type-error';
}

/**
 * Check if TypeScript error can be auto-fixed
 */
function isTypeScriptFixable(): boolean {
  // Some TypeScript errors could theoretically be fixed
  // but we'll be conservative and only mark known fixable ones
  return false; // Default: not fixable via automation
}

/**
 * Get suggestion for fixing TypeScript error
 */
function getTypeScriptSuggestion(code: number): string {
  const suggestions: Record<number, string> = {
    6133: 'Remove the variable or use it in your code',
    6138: 'Remove unused variables or use them',
    7006: 'Remove the parameter or use it in the function',
    18004: 'Remove the type definition or use it',
    2304: 'Check that this name is defined and imported correctly',
    2307: 'Verify the module path and that the package is installed',
  };

  return suggestions[code] || 'Fix this TypeScript error';
}
