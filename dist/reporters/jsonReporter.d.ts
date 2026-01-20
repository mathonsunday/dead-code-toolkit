/**
 * JSON reporter - formats analysis results as JSON for programmatic consumption
 * Optimized for LLM interpretation
 */
import type { AnalysisResult } from '../types.js';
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
    id: string;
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
export declare function createJSONReport(result: AnalysisResult): JSONReport;
/**
 * Format JSON report as indented string for display
 */
export declare function formatJSONReport(report: JSONReport): string;
/**
 * Format JSON report as compact string for logging
 */
export declare function formatJSONReportCompact(report: JSONReport): string;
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
export declare function createLLMSummary(result: AnalysisResult): LLMSummaryReport;
//# sourceMappingURL=jsonReporter.d.ts.map