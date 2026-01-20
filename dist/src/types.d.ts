/**
 * Core type definitions for dead code analysis toolkit
 */
/**
 * Configuration options for dead code analysis
 */
export interface AnalysisOptions {
    /** Absolute path to project root directory */
    projectRoot: string;
    /** Which checks to run. Default: all */
    checks?: CheckType[];
    /** Automatically fix issues where possible */
    fix?: boolean;
    /** Custom paths to configuration files */
    configPaths?: Partial<Record<string, string>>;
    /** Verbose logging output */
    verbose?: boolean;
}
/**
 * Available check types
 */
export type CheckType = 'knip' | 'typescript' | 'eslint' | 'type-coverage' | 'exhaustiveness' | 'all';
/**
 * Result of a single analysis check
 */
export interface CheckResult {
    type: CheckType;
    status: 'success' | 'failure' | 'skipped';
    findings: Finding[];
    executionTime: number;
    error?: string;
}
/**
 * Individual finding - a piece of dead code or issue detected
 */
export interface Finding {
    /** Category of the finding */
    category: 'unused-export' | 'unused-file' | 'unused-dependency' | 'type-error' | 'unused-var' | 'redundant-type' | 'union-issue' | 'unused-param';
    /** Severity level */
    severity: 'error' | 'warning' | 'info';
    /** File path (relative to project root) */
    file: string;
    /** Line number (1-based, if applicable) */
    line?: number;
    /** Column number (1-based, if applicable) */
    column?: number;
    /** Human-readable message describing the issue */
    message: string;
    /** Whether this issue can be automatically fixed */
    fixable: boolean;
    /** Suggestion for how to fix the issue */
    suggestion?: string;
    /** Source tool that detected this */
    source: CheckType;
    /** Rule name or code from the tool */
    rule?: string;
}
/**
 * Summary statistics for analysis results
 */
export interface AnalysisSummary {
    /** Total number of issues found */
    totalIssues: number;
    /** Breakdown by category */
    byCategory: Record<string, number>;
    /** Number of issues that can be auto-fixed */
    fixableCount: number;
    /** Number of errors (highest severity) */
    errorCount: number;
    /** Number of warnings */
    warningCount: number;
    /** Number of info/low severity items */
    infoCount: number;
}
/**
 * Complete analysis result
 */
export interface AnalysisResult {
    /** Overall status of the analysis */
    status: 'success' | 'partial' | 'failure';
    /** Summary statistics */
    summary: AnalysisSummary;
    /** All findings from all checks */
    findings: Finding[];
    /** Results from individual checks */
    checkResults: CheckResult[];
    /** Total execution time in milliseconds */
    executionTime: number;
    /** Error message if status is 'failure' */
    error?: string;
}
/**
 * Result of applying fixes
 */
export interface FixResult {
    /** Overall status */
    status: 'success' | 'partial' | 'failure';
    /** Number of issues fixed */
    fixedCount: number;
    /** Number of issues that could not be fixed */
    unfixedCount: number;
    /** Files that were modified */
    modifiedFiles: string[];
    /** Details of what was fixed */
    fixes: FixDetail[];
    /** Any errors that occurred */
    errors?: string[];
}
/**
 * Details about a single fix that was applied
 */
export interface FixDetail {
    /** The finding that was fixed */
    finding: Finding;
    /** What was changed */
    action: string;
    /** Was it successful */
    success: boolean;
    /** Error message if unsuccessful */
    error?: string;
}
/**
 * Configuration options for setup
 */
export interface SetupOptions {
    /** Absolute path to project root */
    projectRoot: string;
    /** Install pre-commit hooks */
    setupHooks?: boolean;
    /** Install npm dependencies */
    installDependencies?: boolean;
    /** Override default configs */
    configOverrides?: Partial<Record<string, unknown>>;
    /** Show detailed output */
    verbose?: boolean;
}
/**
 * Result of setup process
 */
export interface SetupResult {
    /** Overall status */
    status: 'success' | 'partial' | 'failure';
    /** Files created during setup */
    filesCreated: string[];
    /** Scripts added to package.json */
    scriptsAdded: string[];
    /** Dependencies installed */
    dependenciesInstalled: string[];
    /** Next steps for user */
    nextSteps: string[];
    /** Any errors that occurred */
    errors?: string[];
}
/**
 * Detected project configuration
 */
export interface ProjectConfig {
    /** Root directory */
    root: string;
    /** Whether package.json exists */
    hasPackageJson: boolean;
    /** Whether TypeScript is configured */
    hasTypeScript: boolean;
    /** TypeScript config path if present */
    tsconfigPath?: string;
    /** Project type */
    type: 'react' | 'node' | 'fullstack' | 'unknown';
    /** Existing tool configs present */
    existingConfigs: {
        eslint?: string;
        prettier?: string;
        knip?: string;
        husky?: string;
        [key: string]: string | undefined;
    };
}
//# sourceMappingURL=types.d.ts.map