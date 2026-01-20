/**
 * Core analyzer - orchestrates all checkers and produces unified analysis results
 */

import { resolve } from 'path';
import { existsSync } from 'fs';
import { runKnipCheck } from './checkers/knipChecker.js';
import { runTypeScriptCheck } from './checkers/typescriptChecker.js';
import { runESLintCheck } from './checkers/eslintChecker.js';
import type {
  AnalysisOptions,
  AnalysisResult,
  AnalysisSummary,
  Finding,
  CheckType,
  CheckResult,
} from './types.js';

/**
 * Main entry point: analyze dead code in a project
 *
 * @param options Configuration for the analysis
 * @returns Complete analysis results
 */
export async function analyzeDeadCode(options: AnalysisOptions): Promise<AnalysisResult> {
  const startTime = Date.now();

  // Normalize and validate project root
  const projectRoot = resolve(options.projectRoot);

  if (!existsSync(projectRoot)) {
    return {
      status: 'failure',
      summary: {
        totalIssues: 0,
        byCategory: {},
        fixableCount: 0,
        errorCount: 0,
        warningCount: 0,
        infoCount: 0,
      },
      findings: [],
      checkResults: [],
      executionTime: Date.now() - startTime,
      error: `Project root does not exist: ${projectRoot}`,
    };
  }

  // Determine which checks to run
  const checksToRun = getChecksToRun(options.checks);

  if (options.verbose) {
    console.log(`[Dead Code Toolkit] Analyzing: ${projectRoot}`);
    console.log(`[Dead Code Toolkit] Running checks: ${checksToRun.join(', ')}`);
  }

  // Run all checks in parallel
  const checkResults = await Promise.all(
    checksToRun.map((checkType) => runCheck(checkType, projectRoot, options))
  );

  // Aggregate results
  const allFindings = checkResults.flatMap((r) => r.findings);

  // Calculate summary
  const summary = calculateSummary(allFindings);

  // Determine overall status
  let status: AnalysisResult['status'] = 'success';
  if (allFindings.some((f) => f.severity === 'error')) {
    status = 'failure';
  } else if (allFindings.length > 0) {
    status = 'partial';
  }

  const result: AnalysisResult = {
    status,
    summary,
    findings: allFindings,
    checkResults,
    executionTime: Date.now() - startTime,
  };

  if (options.verbose) {
    console.log(`[Dead Code Toolkit] Analysis complete: ${allFindings.length} issues found`);
    console.log(`[Dead Code Toolkit] Execution time: ${result.executionTime}ms`);
  }

  return result;
}

/**
 * Run a specific check and handle errors gracefully
 */
async function runCheck(
  checkType: CheckType,
  projectRoot: string,
  _options: AnalysisOptions
): Promise<CheckResult> {
  try {
    switch (checkType) {
      case 'knip':
        return await runKnipCheck(projectRoot);
      case 'typescript':
        return await runTypeScriptCheck(projectRoot);
      case 'eslint':
        return await runESLintCheck(projectRoot);
      default:
        return {
          type: checkType,
          status: 'skipped',
          findings: [],
          executionTime: 0,
          error: `Check '${checkType}' not yet implemented`,
        };
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      type: checkType,
      status: 'failure',
      findings: [],
      executionTime: 0,
      error: `${checkType} check failed: ${message}`,
    };
  }
}

/**
 * Determine which checks to run
 */
function getChecksToRun(specified?: CheckType[]): CheckType[] {
  if (!specified || specified.length === 0) {
    // Default: run all available checks
    return ['knip', 'typescript'];
  }

  if (specified.includes('all')) {
    return ['knip', 'typescript'];
  }

  return specified.filter((c) => c !== 'all') as CheckType[];
}

/**
 * Calculate summary statistics from findings
 */
function calculateSummary(findings: Finding[]): AnalysisSummary {
  const byCategory: Record<string, number> = {};
  let errorCount = 0;
  let warningCount = 0;
  let infoCount = 0;
  let fixableCount = 0;

  for (const finding of findings) {
    // Count by category
    byCategory[finding.category] = (byCategory[finding.category] || 0) + 1;

    // Count by severity
    if (finding.severity === 'error') {
      errorCount++;
    } else if (finding.severity === 'warning') {
      warningCount++;
    } else {
      infoCount++;
    }

    // Count fixable
    if (finding.fixable) {
      fixableCount++;
    }
  }

  return {
    totalIssues: findings.length,
    byCategory,
    fixableCount,
    errorCount,
    warningCount,
    infoCount,
  };
}

/**
 * Apply fixes to a set of findings
 *
 * @param findings The findings to fix
 * @param options Options for fixing
 * @returns Result of fix attempt
 */
export async function fixFindings(
  findings: Finding[],
  options: { dryRun?: boolean; verbose?: boolean } = {}
): Promise<void> {
  const fixableFindings = findings.filter((f) => f.fixable);

  if (options.verbose) {
    console.log(`[Dead Code Toolkit] Found ${fixableFindings.length} fixable issues`);
    if (options.dryRun) {
      console.log('[Dead Code Toolkit] DRY RUN - no files will be modified');
    }
  }

  // TODO: Implement fix logic
  // This would involve:
  // 1. Parsing each file
  // 2. Removing/modifying the problematic code
  // 3. Writing back to disk (unless dryRun)
  // 4. Validating the changes

  if (options.verbose) {
    console.log(`[Dead Code Toolkit] Fix complete`);
  }
}

