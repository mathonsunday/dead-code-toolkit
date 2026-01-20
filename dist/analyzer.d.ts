/**
 * Core analyzer - orchestrates all checkers and produces unified analysis results
 */
import type { AnalysisOptions, AnalysisResult, Finding } from './types.js';
/**
 * Main entry point: analyze dead code in a project
 *
 * @param options Configuration for the analysis
 * @returns Complete analysis results
 */
export declare function analyzeDeadCode(options: AnalysisOptions): Promise<AnalysisResult>;
/**
 * Apply fixes to a set of findings
 *
 * @param findings The findings to fix
 * @param options Options for fixing
 * @returns Result of fix attempt
 */
export declare function fixFindings(findings: Finding[], options?: {
    dryRun?: boolean;
    verbose?: boolean;
}): Promise<void>;
//# sourceMappingURL=analyzer.d.ts.map