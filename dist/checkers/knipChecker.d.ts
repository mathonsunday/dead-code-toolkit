/**
 * Knip integration for detecting unused exports, files, and dependencies
 * Knip performs symbol-level analysis to find unused code
 */
import type { CheckResult } from '../types.js';
/**
 * Run Knip analysis on a project
 * Requires Knip to be installed as a dependency
 */
export declare function runKnipCheck(projectRoot: string): Promise<CheckResult>;
//# sourceMappingURL=knipChecker.d.ts.map