/**
 * JSON reporter - formats analysis results as JSON for programmatic consumption
 * Optimized for LLM interpretation
 */
/**
 * Convert analysis result to JSON report
 */
export function createJSONReport(result) {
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
function findingToJSON(finding, index) {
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
function generateRecommendations(result) {
    const recommendations = [];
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
        recommendations.push(`Review and remove ${unusedExports.length} unused export${unusedExports.length !== 1 ? 's' : ''} from your codebase`);
    }
    // Unused files
    const unusedFiles = result.findings.filter((f) => f.category === 'unused-file');
    if (unusedFiles.length > 0) {
        recommendations.push(`Consider deleting ${unusedFiles.length} unused file${unusedFiles.length !== 1 ? 's' : ''} (manual review recommended)`);
    }
    // Type errors
    const typeErrors = result.findings.filter((f) => f.severity === 'error');
    if (typeErrors.length > 0) {
        recommendations.push(`Fix ${typeErrors.length} type error${typeErrors.length !== 1 ? 's' : ''} to ensure code correctness`);
    }
    // Union/type issues
    const unionIssues = result.findings.filter((f) => f.category === 'union-issue');
    if (unionIssues.length > 0) {
        recommendations.push(`Review ${unionIssues.length} union type issue${unionIssues.length !== 1 ? 's' : ''} for type safety`);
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
export function formatJSONReport(report) {
    return JSON.stringify(report, null, 2);
}
/**
 * Format JSON report as compact string for logging
 */
export function formatJSONReportCompact(report) {
    return JSON.stringify(report);
}
export function createLLMSummary(result) {
    const topIssues = [];
    const categoryMap = new Map();
    for (const finding of result.findings) {
        const key = finding.category;
        const current = categoryMap.get(key) || { count: 0, severities: new Set(), fixable: 0 };
        current.count++;
        current.severities.add(finding.severity);
        if (finding.fixable)
            current.fixable++;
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
    let status = 'clean';
    if (result.findings.length === 0) {
        status = 'success';
    }
    else if (result.findings.some((f) => f.severity === 'error')) {
        status = 'failure';
    }
    else if (result.findings.length > 0) {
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
function generateSummaryText(result, topIssues) {
    if (result.findings.length === 0) {
        return 'Your codebase is clean with no dead code detected.';
    }
    const parts = [`Found ${result.findings.length} issues:`];
    for (const issue of topIssues.slice(0, 3)) {
        const fixStr = issue.fixable > 0 ? ` (${issue.fixable} auto-fixable)` : '';
        parts.push(`  • ${issue.count}x ${issue.type}${fixStr}`);
    }
    if (topIssues.length > 3) {
        parts.push(`  • ... and ${topIssues.length - 3} more categories`);
    }
    return parts.join('\n');
}
//# sourceMappingURL=jsonReporter.js.map