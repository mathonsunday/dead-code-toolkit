/**
 * JSON reporter - formats analysis results as JSON for programmatic consumption
 * Optimized for LLM interpretation
 */

import type { AnalysisResult, Finding } from '../types.js';

export interface JSONReport {
  version: '1.0';
  timestamp: string;
  status: AnalysisResult['status'];
  summary: {
    totalIssues: number;
    fixableIssues: number;
    byCategory: Record<string, number>;
    bySeverity: {
      errors: number;
      warnings: number;
      info: number;
    };
    executionTimeMs: number;
  };
  findings: JSONFinding[];
  recommendations: string[];
  checksRun: string[];
}

export interface JSONFinding {
  id: string; // Unique identifier for this finding
  category: string;
  severity: string;
  file: string;
  location?: {
    line?: number;
    column?: number;
  };
  message: string;
  fixable: boolean;
  suggestion?: string;
  source: string;
  rule?: string;
}

/**
 * Convert analysis result to JSON report
 */
export function createJSONReport(result: AnalysisResult): JSONReport {
  return {
    version: '1.0',
    timestamp: new Date().toISOString(),
    status: result.status,
    summary: {
      totalIssues: result.summary.totalIssues,
      fixableIssues: result.summary.fixableCount,
      byCategory: result.summary.byCategory,
      bySeverity: {
        errors: result.summary.errorCount,
        warnings: result.summary.warningCount,
        info: result.summary.infoCount,
      },
      executionTimeMs: result.executionTime,
    },
    findings: result.findings.map((f, i) => findingToJSON(f, i)),
    recommendations: generateRecommendations(result),
    checksRun: result.checkResults.map((c) => c.type),
  };
}

/**
 * Convert individual finding to JSON format
 */
function findingToJSON(finding: Finding, index: number): JSONFinding {
  return {
    id: `finding_${index}`,
    category: finding.category,
    severity: finding.severity,
    file: finding.file,
    location: finding.line
      ? {
          line: finding.line,
          column: finding.column,
        }
      : undefined,
    message: finding.message,
    fixable: finding.fixable,
    suggestion: finding.suggestion,
    source: finding.source,
    rule: finding.rule,
  };
}

/**
 * Generate actionable recommendations based on findings
 */
function generateRecommendations(result: AnalysisResult): string[] {
  const recommendations: string[] = [];

  // Count fixable vs unfixable
  const fixable = result.findings.filter((f) => f.fixable).length;
  const unfixable = result.findings.length - fixable;

  // Fixable issues
  if (fixable > 0) {
    recommendations.push(`Run 'npm run dead-code:fix' to automatically fix ${fixable} issue${fixable !== 1 ? 's' : ''}`);
  }

  // Unused exports
  const unusedExports = result.findings.filter((f) => f.category === 'unused-export');
  if (unusedExports.length > 0) {
    recommendations.push(
      `Review and remove ${unusedExports.length} unused export${unusedExports.length !== 1 ? 's' : ''} from your codebase`
    );
  }

  // Unused files
  const unusedFiles = result.findings.filter((f) => f.category === 'unused-file');
  if (unusedFiles.length > 0) {
    recommendations.push(
      `Consider deleting ${unusedFiles.length} unused file${unusedFiles.length !== 1 ? 's' : ''} (manual review recommended)`
    );
  }

  // Type errors
  const typeErrors = result.findings.filter((f) => f.severity === 'error');
  if (typeErrors.length > 0) {
    recommendations.push(
      `Fix ${typeErrors.length} type error${typeErrors.length !== 1 ? 's' : ''} to ensure code correctness`
    );
  }

  // Union/type issues
  const unionIssues = result.findings.filter((f) => f.category === 'union-issue');
  if (unionIssues.length > 0) {
    recommendations.push(
      `Review ${unionIssues.length} union type issue${unionIssues.length !== 1 ? 's' : ''} for type safety`
    );
  }

  // General suggestions
  if (unfixable > 0 && fixable === 0) {
    recommendations.push(`Manually review and fix the ${unfixable} remaining issue${unfixable !== 1 ? 's' : ''}`);
  }

  if (result.findings.length === 0) {
    recommendations.push('✓ No dead code detected! Your codebase is clean.');
  }

  return recommendations;
}

/**
 * Format JSON report as indented string for display
 */
export function formatJSONReport(report: JSONReport): string {
  return JSON.stringify(report, null, 2);
}

/**
 * Format JSON report as compact string for logging
 */
export function formatJSONReportCompact(report: JSONReport): string {
  return JSON.stringify(report);
}

/**
 * Create a summary report for LLM consumption
 */
export interface LLMSummaryReport {
  status: 'success' | 'failure' | 'partial' | 'clean';
  totalIssues: number;
  summary: string;
  topIssues: Array<{
    count: number;
    type: string;
    severity: string;
    fixable: number;
  }>;
  actionItems: string[];
}

export function createLLMSummary(result: AnalysisResult): LLMSummaryReport {
  const topIssues: LLMSummaryReport['topIssues'] = [];
  const categoryMap = new Map<string, { count: number; severities: Set<string>; fixable: number }>();

  for (const finding of result.findings) {
    const key = finding.category;
    const current = categoryMap.get(key) || { count: 0, severities: new Set(), fixable: 0 };
    current.count++;
    current.severities.add(finding.severity);
    if (finding.fixable) current.fixable++;
    categoryMap.set(key, current);
  }

  // Convert to top issues sorted by count
  for (const [type, data] of categoryMap) {
    const severity = Array.from(data.severities).sort()[0] || 'info';
    topIssues.push({
      count: data.count,
      type,
      severity,
      fixable: data.fixable,
    });
  }

  topIssues.sort((a, b) => b.count - a.count);

  // Generate readable summary
  let status: LLMSummaryReport['status'] = 'clean';
  if (result.findings.length === 0) {
    status = 'success';
  } else if (result.findings.some((f) => f.severity === 'error')) {
    status = 'failure';
  } else if (result.findings.length > 0) {
    status = 'partial';
  }

  const summary = generateSummaryText(result, topIssues);

  return {
    status,
    totalIssues: result.findings.length,
    summary,
    topIssues,
    actionItems: generateRecommendations(result),
  };
}

function generateSummaryText(result: AnalysisResult, topIssues: LLMSummaryReport['topIssues']): string {
  if (result.findings.length === 0) {
    return 'Your codebase is clean with no dead code detected.';
  }

  const parts: string[] = [`Found ${result.findings.length} issues:`];

  for (const issue of topIssues.slice(0, 3)) {
    const fixStr = issue.fixable > 0 ? ` (${issue.fixable} auto-fixable)` : '';
    parts.push(`  • ${issue.count}x ${issue.type}${fixStr}`);
  }

  if (topIssues.length > 3) {
    parts.push(`  • ... and ${topIssues.length - 3} more categories`);
  }

  return parts.join('\n');
}
