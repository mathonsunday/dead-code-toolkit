/**
 * Knip integration for detecting unused exports, files, and dependencies
 * Knip performs symbol-level analysis to find unused code
 */
import { execSync } from 'child_process';
/**
 * Run Knip analysis on a project
 * Requires Knip to be installed as a dependency
 */
export async function runKnipCheck(projectRoot) {
    const startTime = Date.now();
    try {
        // Check if knip is available
        if (!isKnipInstalled()) {
            return {
                type: 'knip',
                status: 'skipped',
                findings: [],
                executionTime: Date.now() - startTime,
                error: 'Knip not installed. Install with: npm install --save-dev knip',
            };
        }
        // Run knip and capture output
        const output = await executeKnip(projectRoot);
        // Parse knip output into findings
        const findings = parseKnipOutput(output);
        return {
            type: 'knip',
            status: findings.length > 0 ? 'success' : 'success', // success even if issues found
            findings,
            executionTime: Date.now() - startTime,
        };
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error running Knip';
        return {
            type: 'knip',
            status: 'failure',
            findings: [],
            executionTime: Date.now() - startTime,
            error: `Knip check failed: ${message}`,
        };
    }
}
/**
 * Check if Knip is installed and available
 */
function isKnipInstalled() {
    try {
        execSync('npm list knip 2>/dev/null', { stdio: 'ignore' });
        return true;
    }
    catch {
        return false;
    }
}
/**
 * Execute Knip and return JSON output
 */
async function executeKnip(projectRoot) {
    try {
        // Run knip with JSON output
        // Note: Knip output format varies by version
        // For now, we'll parse the standard text output
        const result = execSync('npx knip --reporter json 2>&1', {
            cwd: projectRoot,
            encoding: 'utf-8',
            maxBuffer: 10 * 1024 * 1024, // 10MB buffer for large projects
        });
        // Parse JSON output if available
        try {
            const parsed = JSON.parse(result);
            return parsed;
        }
        catch {
            // If JSON parsing fails, try text format
            return parseKnipTextOutput(result);
        }
    }
    catch (error) {
        // Knip exits with non-zero code when issues found
        // Re-run to capture output
        const result = execSync('npx knip --reporter json 2>&1 || true', {
            cwd: projectRoot,
            encoding: 'utf-8',
            maxBuffer: 10 * 1024 * 1024,
        });
        try {
            const parsed = JSON.parse(result);
            return parsed;
        }
        catch {
            return parseKnipTextOutput(result);
        }
    }
}
/**
 * Parse Knip text output (fallback for JSON parsing failure)
 */
function parseKnipTextOutput(output) {
    const issues = [];
    // Parse typical Knip output format
    // Example: "src/utils/unused.ts:1:1: Unused export 'helper'"
    const lines = output.split('\n');
    for (const line of lines) {
        if (!line.trim())
            continue;
        // Match pattern: file:line:column: message
        const match = line.match(/^(.+):(\d+):(\d+):\s*(.+)$/);
        if (match) {
            const [, filePath, , , message] = match;
            // Determine issue type from message
            let type = 'unused';
            let exportName;
            if (message.includes('unused')) {
                type = 'unused';
                // Try to extract export name
                const exportMatch = message.match(/['"]([\w$]+)['"]/);
                if (exportMatch)
                    exportName = exportMatch[1];
            }
            else if (message.includes('unresolved')) {
                type = 'unresolved';
            }
            else if (message.includes('unlisted')) {
                type = 'unlisted';
            }
            else if (message.includes('uncalled')) {
                type = 'uncalled';
            }
            issues.push({
                type,
                filePath,
                exportName,
                severity: 'warn',
            });
        }
    }
    return {
        issues,
        hasErrors: issues.length > 0,
    };
}
/**
 * Convert Knip issues to standardized Finding format
 */
function parseKnipOutput(output) {
    const findings = [];
    for (const issue of output.issues) {
        const finding = {
            category: mapKnipTypeToCategory(issue.type),
            severity: 'warning', // Knip outputs are typically warnings
            file: issue.filePath,
            message: formatKnipMessage(issue),
            fixable: isKnipFixable(issue.type),
            suggestion: getKnipSuggestion(issue),
            source: 'knip',
            rule: issue.type,
        };
        findings.push(finding);
    }
    return findings;
}
/**
 * Map Knip issue type to standard category
 */
function mapKnipTypeToCategory(type) {
    switch (type) {
        case 'unused':
            return 'unused-export';
        case 'unresolved':
            return 'type-error';
        case 'unlisted':
            return 'unused-dependency';
        case 'uncalled':
            return 'unused-var';
        default:
            return 'unused-export';
    }
}
/**
 * Format Knip issue into human-readable message
 */
function formatKnipMessage(issue) {
    switch (issue.type) {
        case 'unused':
            return issue.exportName
                ? `Export '${issue.exportName}' is unused`
                : 'Unused export';
        case 'unresolved':
            return `Unresolved import or reference`;
        case 'unlisted':
            return `Unlisted dependency`;
        case 'uncalled':
            return `Function or method never called`;
        default:
            return 'Dead code detected';
    }
}
/**
 * Determine if a Knip issue can be auto-fixed
 */
function isKnipFixable(type) {
    // Only unused exports can be reliably auto-fixed
    return type === 'unused';
}
/**
 * Get suggestion for fixing a Knip issue
 */
function getKnipSuggestion(issue) {
    switch (issue.type) {
        case 'unused':
            return issue.exportName
                ? `Remove 'export' keyword or the entire '${issue.exportName}' declaration`
                : 'Remove this export or use it somewhere in your codebase';
        case 'unresolved':
            return 'Check the import path is correct and the module exists';
        case 'unlisted':
            return 'Add this to your package.json dependencies';
        case 'uncalled':
            return 'Remove this function or call it somewhere';
        default:
            return 'Review and consider removing this code';
    }
}
//# sourceMappingURL=knipChecker.js.map