/**
 * package.json updater
 * Safely updates package.json with new scripts and dependencies
 */
interface PackageJson {
    name?: string;
    version?: string;
    scripts?: Record<string, string>;
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
    [key: string]: unknown;
}
/**
 * Read package.json from project
 */
export declare function readPackageJson(projectRoot: string): PackageJson;
/**
 * Write package.json back to disk
 */
export declare function writePackageJson(projectRoot: string, packageJson: PackageJson): void;
/**
 * Add scripts to package.json
 * Returns list of added scripts
 */
export declare function addScripts(packageJson: PackageJson): string[];
/**
 * Get recommended dev dependencies
 */
export declare function getRecommendedDevDependencies(): Record<string, string>;
/**
 * Check which dev dependencies are already installed
 */
export declare function getInstalledDevDependencies(packageJson: PackageJson): Record<string, string>;
/**
 * Get missing dev dependencies that need to be installed
 */
export declare function getMissingDevDependencies(packageJson: PackageJson): Record<string, string>;
/**
 * Format dependencies for npm install command
 */
export declare function formatDependenciesForInstall(deps: Record<string, string>): string[];
/**
 * Update package.json with all necessary changes
 */
export declare function updatePackageJson(projectRoot: string, options?: {
    addScripts?: boolean;
    installDependencies?: boolean;
}): {
    scriptsAdded: string[];
    dependenciesToInstall: Record<string, string>;
    updated: boolean;
};
export {};
//# sourceMappingURL=packageJsonUpdater.d.ts.map