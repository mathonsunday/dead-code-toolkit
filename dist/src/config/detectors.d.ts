/**
 * Project structure detection
 * Auto-detects project type and configuration
 */
import type { ProjectConfig } from '../types.js';
/**
 * Detect project configuration and type
 */
export declare function detectProjectConfig(projectRoot: string): ProjectConfig;
/**
 * Get entry points for a project based on its type
 */
export declare function getEntryPoints(config: ProjectConfig): string[];
/**
 * Get project source patterns for Knip
 */
export declare function getProjectPatterns(config: ProjectConfig): string[];
/**
 * Get ignore patterns for Knip
 */
export declare function getIgnorePatterns(): string[];
/**
 * Get ESLint paths configuration
 */
export declare function getESLintPaths(config: ProjectConfig): {
    include: string[];
    exclude: string[];
};
//# sourceMappingURL=detectors.d.ts.map