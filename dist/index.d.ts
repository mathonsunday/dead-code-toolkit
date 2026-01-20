/**
 * Main entry point for dead code toolkit
 * Exports public API for programmatic usage
 */
export { analyzeDeadCode, fixFindings } from './analyzer.js';
export type { AnalysisOptions, AnalysisResult, AnalysisSummary, CheckResult, CheckType, Finding, FixResult, FixDetail, SetupOptions, SetupResult, ProjectConfig, } from './types.js';
export { createJSONReport, formatJSONReport, formatJSONReportCompact, createLLMSummary, type JSONReport, type JSONFinding, type LLMSummaryReport, } from './reporters/jsonReporter.js';
export { runKnipCheck } from './checkers/knipChecker.js';
export { runTypeScriptCheck } from './checkers/typescriptChecker.js';
export { setupProject } from './setup/installer.js';
export { detectProjectConfig, getEntryPoints, getProjectPatterns } from './config/detectors.js';
export { generateKnipConfig, generateESLintRules, generateTypeCoverageConfig, generateLintStagedConfig, generatePackageJsonScripts, } from './config/templates.js';
//# sourceMappingURL=index.d.ts.map