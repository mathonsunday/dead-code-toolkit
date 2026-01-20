/**
 * package.json updater
 * Safely updates package.json with new scripts and dependencies
 */
import { readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';
import { generatePackageJsonScripts } from '../config/templates.js';
/**
 * Read package.json from project
 */
export function readPackageJson(projectRoot) {
    const packageJsonPath = resolve(projectRoot, 'package.json');
    try {
        const content = readFileSync(packageJsonPath, 'utf-8');
        return JSON.parse(content);
    }
    catch (error) {
        throw new Error(`Failed to read package.json: ${error instanceof Error ? error.message : String(error)}`);
    }
}
/**
 * Write package.json back to disk
 */
export function writePackageJson(projectRoot, packageJson) {
    const packageJsonPath = resolve(projectRoot, 'package.json');
    try {
        writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2) + '\n');
    }
    catch (error) {
        throw new Error(`Failed to write package.json: ${error instanceof Error ? error.message : String(error)}`);
    }
}
/**
 * Add scripts to package.json
 * Returns list of added scripts
 */
export function addScripts(packageJson) {
    const scriptsToAdd = generatePackageJsonScripts();
    const addedScripts = [];
    if (!packageJson.scripts) {
        packageJson.scripts = {};
    }
    for (const [name, command] of Object.entries(scriptsToAdd)) {
        if (!packageJson.scripts[name]) {
            packageJson.scripts[name] = command;
            addedScripts.push(name);
        }
    }
    return addedScripts;
}
/**
 * Get recommended dev dependencies
 */
export function getRecommendedDevDependencies() {
    return {
        knip: '^5.82.1',
        'type-coverage': '^2.29.7',
        'typescript-coverage-report': '^1.1.1',
        husky: '^9.1.7',
        'lint-staged': '^16.2.7',
        '@commitlint/cli': '^20.3.1',
        '@commitlint/config-conventional': '^20.3.1',
    };
}
/**
 * Check which dev dependencies are already installed
 */
export function getInstalledDevDependencies(packageJson) {
    const devDeps = packageJson.devDependencies || {};
    const recommended = getRecommendedDevDependencies();
    const installed = {};
    for (const [name] of Object.entries(recommended)) {
        if (devDeps[name]) {
            installed[name] = devDeps[name];
        }
    }
    return installed;
}
/**
 * Get missing dev dependencies that need to be installed
 */
export function getMissingDevDependencies(packageJson) {
    const devDeps = packageJson.devDependencies || {};
    const recommended = getRecommendedDevDependencies();
    const missing = {};
    for (const [name, version] of Object.entries(recommended)) {
        if (!devDeps[name]) {
            missing[name] = version;
        }
    }
    return missing;
}
/**
 * Format dependencies for npm install command
 */
export function formatDependenciesForInstall(deps) {
    return Object.entries(deps).map(([name, version]) => `${name}@${version}`);
}
/**
 * Update package.json with all necessary changes
 */
export function updatePackageJson(projectRoot, options = {}) {
    const packageJson = readPackageJson(projectRoot);
    let updated = false;
    const scriptsAdded = [];
    // Add scripts
    if (options.addScripts !== false) {
        const added = addScripts(packageJson);
        if (added.length > 0) {
            scriptsAdded.push(...added);
            updated = true;
        }
    }
    // Get dependencies to install
    let dependenciesToInstall = {};
    if (options.installDependencies !== false) {
        dependenciesToInstall = getMissingDevDependencies(packageJson);
    }
    // Write back if updated
    if (updated) {
        writePackageJson(projectRoot, packageJson);
    }
    return {
        scriptsAdded,
        dependenciesToInstall,
        updated,
    };
}
//# sourceMappingURL=packageJsonUpdater.js.map