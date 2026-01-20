/**
 * Main entry point for dead code toolkit
 * Exports public API for programmatic usage
 */

// Core functions
export { analyzeDeadCode, fixFindings } from './analyzer.js';

// Types
export type {
  AnalysisOptions,
  AnalysisResult,
  AnalysisSummary,
  CheckResult,
  CheckType,
  Finding,
  FixResult,
  FixDetail,
  SetupOptions,
  SetupResult,
  ProjectConfig,
} from './types.js';

// Reporters
export {
  createJSONReport,
  formatJSONReport,
  formatJSONReportCompact,
  createLLMSummary,
  type JSONReport,
  type JSONFinding,
  type LLMSummaryReport,
} from './reporters/jsonReporter.js';

// Checkers (for advanced usage)
export { runKnipCheck } from './checkers/knipChecker.js';
export { runTypeScriptCheck } from './checkers/typescriptChecker.js';

// Setup functions
export { setupProject } from './setup/installer.js';

// Config utilities (for advanced usage)
export { detectProjectConfig, getEntryPoints, getProjectPatterns } from './config/detectors.js';
export {
  generateKnipConfig,
  generateESLintRules,
  generateTypeCoverageConfig,
  generateLintStagedConfig,
  generatePackageJsonScripts,
} from './config/templates.js';
