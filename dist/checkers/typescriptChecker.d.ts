/**
 * TypeScript compiler integration for detecting type errors
 * Uses tsc to compile and collect diagnostics
 */
import type { CheckResult } from '../types.js';
/**
 * Run TypeScript type checking on a project
 */
export declare function runTypeScriptCheck(projectRoot: string): Promise<CheckResult>;
//# sourceMappingURL=typescriptChecker.d.ts.map