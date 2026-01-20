/**
 * Configuration file templates
 * Generates default configs for Knip, ESLint, etc.
 */
import type { ProjectConfig } from '../types.js';
/**
 * Generate knip.json configuration
 */
export declare function generateKnipConfig(config: ProjectConfig): Record<string, unknown>;
/**
 * Generate knip.json as JSON string
 */
export declare function generateKnipConfigJSON(config: ProjectConfig): string;
/**
 * Generate ESLint configuration partial (rules to add)
 */
export declare function generateESLintRules(): Record<string, unknown>;
/**
 * Generate ESLint configuration as JavaScript code
 */
export declare function generateESLintConfigCode(): string;
/**
 * Generate typecoveragerc.json configuration
 */
export declare function generateTypeCoverageConfig(config: ProjectConfig): Record<string, unknown>;
/**
 * Generate typecoveragerc.json as JSON string
 */
export declare function generateTypeCoverageConfigJSON(config: ProjectConfig): string;
/**
 * Generate .lintstagedrc.json configuration
 */
export declare function generateLintStagedConfig(): Record<string, unknown>;
/**
 * Generate .lintstagedrc.json as JSON string
 */
export declare function generateLintStagedConfigJSON(): string;
/**
 * Generate pre-commit hook script
 */
export declare function generatePreCommitHook(): string;
/**
 * Generate package.json scripts to add
 */
export declare function generatePackageJsonScripts(): Record<string, string>;
/**
 * Configuration templates metadata
 */
export declare const CONFIG_TEMPLATES: {
    readonly knip: {
        readonly filename: "knip.json";
        readonly description: "Knip configuration for dead code detection";
        readonly generator: typeof generateKnipConfigJSON;
    };
    readonly eslint: {
        readonly filename: "eslint.config.js (partial - add to existing config)";
        readonly description: "ESLint rules for dead code detection";
        readonly generator: typeof generateESLintConfigCode;
    };
    readonly typeCoverage: {
        readonly filename: "typecoveragerc.json";
        readonly description: "Type coverage measurement configuration";
        readonly generator: typeof generateTypeCoverageConfigJSON;
    };
    readonly lintStaged: {
        readonly filename: ".lintstagedrc.json";
        readonly description: "Lint-staged configuration for staged files";
        readonly generator: typeof generateLintStagedConfigJSON;
    };
    readonly preCommit: {
        readonly filename: ".husky/pre-commit";
        readonly description: "Pre-commit hook script";
        readonly generator: typeof generatePreCommitHook;
    };
};
//# sourceMappingURL=templates.d.ts.map