/**
 * Project structure detection
 * Auto-detects project type and configuration
 */
import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
/**
 * Detect project configuration and type
 */
export function detectProjectConfig(projectRoot) {
    const config = {
        root: projectRoot,
        hasPackageJson: false,
        hasTypeScript: false,
        type: 'unknown',
        existingConfigs: {},
    };
    // Check for package.json
    const packageJsonPath = resolve(projectRoot, 'package.json');
    if (existsSync(packageJsonPath)) {
        config.hasPackageJson = true;
        try {
            const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
            // Check for React
            if (packageJson.dependencies?.react || packageJson.devDependencies?.react) {
                config.type = 'react';
            }
            // Check for Node.js frameworks
            else if (packageJson.dependencies?.express ||
                packageJson.dependencies?.fastify ||
                packageJson.dependencies?.['next.js'] ||
                packageJson.dependencies?.nest ||
                packageJson.devDependencies?.['@nestjs/core']) {
                config.type = 'node';
            }
            // Default to Node for backend-only projects
            else if (packageJson.type === 'module' && !packageJson.dependencies?.react) {
                config.type = 'node';
            }
            // Check if it's a monorepo
            if (packageJson.workspaces) {
                config.type = 'fullstack';
            }
        }
        catch (_error) {
            // Ignore parsing errors
        }
    }
    // Check for TypeScript
    const tsconfigPath = resolve(projectRoot, 'tsconfig.json');
    if (existsSync(tsconfigPath)) {
        config.hasTypeScript = true;
        config.tsconfigPath = tsconfigPath;
    }
    // Detect existing configs
    const configFiles = [
        { key: 'eslint', names: ['.eslintrc.js', '.eslintrc.json', 'eslint.config.js'] },
        { key: 'prettier', names: ['.prettierrc', '.prettierrc.js', 'prettier.config.js'] },
        { key: 'knip', names: ['knip.json'] },
        { key: 'husky', names: ['.husky'] },
    ];
    for (const { key, names } of configFiles) {
        for (const name of names) {
            const path = resolve(projectRoot, name);
            if (existsSync(path)) {
                config.existingConfigs[key] = path;
                break;
            }
        }
    }
    // If no type detected, infer from structure
    if (config.type === 'unknown') {
        if (hasSrcDirectory(projectRoot)) {
            config.type = config.hasPackageJson ? 'node' : 'unknown';
        }
    }
    return config;
}
/**
 * Check if project has a src directory
 */
function hasSrcDirectory(projectRoot) {
    return existsSync(resolve(projectRoot, 'src'));
}
/**
 * Get entry points for a project based on its type
 */
export function getEntryPoints(config) {
    const entry = [];
    const root = config.root;
    switch (config.type) {
        case 'react':
            entry.push('src/main.ts', 'src/main.tsx', 'src/index.ts', 'src/index.tsx');
            break;
        case 'node':
            // Common Node.js entry points
            entry.push('src/index.ts', 'src/main.ts', 'dist/index.js', 'index.ts', 'api/index.ts');
            break;
        case 'fullstack':
            // Monorepo: pick sensible defaults
            entry.push('src/main.ts', 'src/index.ts', 'api/index.ts', 'backend/src/index.ts');
            break;
        default:
            // Fallback
            entry.push('src/index.ts', 'index.ts');
    }
    // Filter to entries that exist
    const existingEntries = entry.filter((e) => existsSync(resolve(root, e)));
    // If nothing found, add default globs
    if (existingEntries.length === 0) {
        existingEntries.push('src/index.ts');
    }
    return existingEntries;
}
/**
 * Get project source patterns for Knip
 */
export function getProjectPatterns(config) {
    const patterns = [];
    switch (config.type) {
        case 'react':
            patterns.push('src/**/*.{ts,tsx}');
            break;
        case 'node':
            patterns.push('src/**/*.ts', 'api/**/*.ts', 'lib/**/*.ts');
            break;
        case 'fullstack':
            patterns.push('src/**/*.{ts,tsx}', 'api/**/*.ts', 'backend/**/*.ts');
            break;
        default:
            patterns.push('**/*.ts', '**/*.tsx');
    }
    return patterns;
}
/**
 * Get ignore patterns for Knip
 */
export function getIgnorePatterns() {
    return [
        'dist/**',
        'build/**',
        'node_modules/**',
        '**/*.d.ts',
        '**/node_modules/**',
        '.next/**',
        'out/**',
        'coverage/**',
        '.git/**',
    ];
}
/**
 * Get ESLint paths configuration
 */
export function getESLintPaths(config) {
    const include = getProjectPatterns(config);
    const exclude = getIgnorePatterns();
    return { include, exclude };
}
//# sourceMappingURL=detectors.js.map