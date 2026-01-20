/**
 * Git hooks installer
 * Sets up Husky and pre-commit hooks
 */
import { existsSync, mkdirSync, writeFileSync, chmodSync, readFileSync } from 'fs';
import { execSync } from 'child_process';
import { resolve } from 'path';
import { generatePreCommitHook } from '../config/templates.js';
/**
 * Check if Husky is installed
 */
export function isHuskyInstalled(projectRoot) {
    try {
        // Check if husky is in package.json or node_modules
        const packageJsonPath = resolve(projectRoot, 'package.json');
        if (existsSync(packageJsonPath)) {
            const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
            return !!(packageJson.devDependencies?.husky ||
                packageJson.dependencies?.husky ||
                existsSync(resolve(projectRoot, 'node_modules/husky')));
        }
        return false;
    }
    catch {
        return false;
    }
}
/**
 * Initialize Husky in a project
 */
export function initializeHusky(projectRoot) {
    try {
        if (!isHuskyInstalled(projectRoot)) {
            console.log('[Hook Installer] Installing Husky...');
            execSync('npx husky install', {
                cwd: projectRoot,
                stdio: 'inherit',
            });
        }
        else {
            console.log('[Hook Installer] Husky already installed');
            // Run husky install to ensure hooks are set up
            execSync('npx husky install', {
                cwd: projectRoot,
                stdio: 'ignore',
            });
        }
        return true;
    }
    catch (error) {
        console.error(`[Hook Installer] Failed to initialize Husky: ${error instanceof Error ? error.message : String(error)}`);
        return false;
    }
}
/**
 * Create .husky directory
 */
export function createHuskyDirectory(projectRoot) {
    const huskyDir = resolve(projectRoot, '.husky');
    if (!existsSync(huskyDir)) {
        mkdirSync(huskyDir, { recursive: true });
    }
    return huskyDir;
}
/**
 * Install pre-commit hook
 */
export function installPreCommitHook(projectRoot) {
    try {
        const huskyDir = createHuskyDirectory(projectRoot);
        const preCommitPath = resolve(huskyDir, 'pre-commit');
        // Check if hook already exists
        let existingContent = '';
        if (existsSync(preCommitPath)) {
            existingContent = readFileSync(preCommitPath, 'utf-8');
        }
        // Generate new hook content
        const newContent = generatePreCommitHook();
        // Only write if different
        if (existingContent !== newContent) {
            writeFileSync(preCommitPath, newContent);
            chmodSync(preCommitPath, 0o755); // Make executable
            console.log('[Hook Installer] Created .husky/pre-commit');
        }
        else {
            console.log('[Hook Installer] .husky/pre-commit already up to date');
        }
        return true;
    }
    catch (error) {
        console.error(`[Hook Installer] Failed to install pre-commit hook: ${error instanceof Error ? error.message : String(error)}`);
        return false;
    }
}
/**
 * Install commit-msg hook for conventional commits
 */
export function installCommitMsgHook(projectRoot) {
    try {
        const huskyDir = createHuskyDirectory(projectRoot);
        const commitMsgPath = resolve(huskyDir, 'commit-msg');
        const content = `#!/bin/sh
# Commit message validation via commitlint
npx --no-install commitlint --edit "$1"`;
        // Check if exists and is the same
        let existingContent = '';
        if (existsSync(commitMsgPath)) {
            existingContent = readFileSync(commitMsgPath, 'utf-8');
        }
        if (existingContent !== content) {
            writeFileSync(commitMsgPath, content);
            chmodSync(commitMsgPath, 0o755);
            console.log('[Hook Installer] Created .husky/commit-msg');
        }
        else {
            console.log('[Hook Installer] .husky/commit-msg already up to date');
        }
        return true;
    }
    catch (error) {
        console.error(`[Hook Installer] Failed to install commit-msg hook: ${error instanceof Error ? error.message : String(error)}`);
        return false;
    }
}
/**
 * Create commitlint config
 */
export function createCommitLintConfig(projectRoot) {
    try {
        const configPath = resolve(projectRoot, 'commitlint.config.js');
        // Check if already exists
        if (existsSync(configPath)) {
            console.log('[Hook Installer] commitlint.config.js already exists');
            return true;
        }
        const content = `module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'refactor',
        'perf',
        'test',
        'docs',
        'chore',
        'style',
        'ci',
        'revert',
      ],
    ],
    'type-case': [2, 'always', 'lowerCase'],
    'subject-case': [2, 'always', 'lowerCase'],
    'subject-full-stop': [2, 'never', '.'],
    'subject-empty': [2, 'never'],
    'header-max-length': [2, 'always', 72],
  },
};`;
        writeFileSync(configPath, content);
        console.log('[Hook Installer] Created commitlint.config.js');
        return true;
    }
    catch (error) {
        console.error(`[Hook Installer] Failed to create commitlint config: ${error instanceof Error ? error.message : String(error)}`);
        return false;
    }
}
/**
 * Full hook setup
 */
export function setupAllHooks(projectRoot) {
    const errors = [];
    // Initialize Husky
    if (!initializeHusky(projectRoot)) {
        errors.push('Failed to initialize Husky');
    }
    // Install hooks
    if (!installPreCommitHook(projectRoot)) {
        errors.push('Failed to install pre-commit hook');
    }
    if (!installCommitMsgHook(projectRoot)) {
        errors.push('Failed to install commit-msg hook');
    }
    // Create config
    if (!createCommitLintConfig(projectRoot)) {
        errors.push('Failed to create commitlint config');
    }
    return {
        success: errors.length === 0,
        errors,
    };
}
//# sourceMappingURL=hookInstaller.js.map