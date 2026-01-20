/**
 * Git hooks installer
 * Sets up Husky and pre-commit hooks
 */
/**
 * Check if Husky is installed
 */
export declare function isHuskyInstalled(projectRoot: string): boolean;
/**
 * Initialize Husky in a project
 */
export declare function initializeHusky(projectRoot: string): boolean;
/**
 * Create .husky directory
 */
export declare function createHuskyDirectory(projectRoot: string): string;
/**
 * Install pre-commit hook
 */
export declare function installPreCommitHook(projectRoot: string): boolean;
/**
 * Install commit-msg hook for conventional commits
 */
export declare function installCommitMsgHook(projectRoot: string): boolean;
/**
 * Create commitlint config
 */
export declare function createCommitLintConfig(projectRoot: string): boolean;
/**
 * Full hook setup
 */
export declare function setupAllHooks(projectRoot: string): {
    success: boolean;
    errors: string[];
};
//# sourceMappingURL=hookInstaller.d.ts.map