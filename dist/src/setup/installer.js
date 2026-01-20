/**
 * Main setup orchestrator
 * Coordinates all setup tasks (configs, dependencies, hooks)
 */
import { existsSync, writeFileSync } from 'fs';
import { resolve } from 'path';
import { execSync } from 'child_process';
import { detectProjectConfig } from '../config/detectors.js';
import { generateKnipConfigJSON, generateTypeCoverageConfigJSON, generateLintStagedConfigJSON, } from '../config/templates.js';
import { updatePackageJson, formatDependenciesForInstall } from './packageJsonUpdater.js';
import { setupAllHooks } from './hookInstaller.js';
/**
 * Main setup function
 */
export async function setupProject(options) {
    const result = {
        status: 'success',
        filesCreated: [],
        scriptsAdded: [],
        dependenciesInstalled: [],
        nextSteps: [],
        errors: [],
    };
    try {
        // Validate project root
        if (!existsSync(options.projectRoot)) {
            throw new Error(`Project root does not exist: ${options.projectRoot}`);
        }
        if (options.verbose) {
            console.log(`[Setup] Starting setup in: ${options.projectRoot}`);
        }
        // Detect project configuration
        const projectConfig = detectProjectConfig(options.projectRoot);
        if (options.verbose) {
            console.log(`[Setup] Detected project type: ${projectConfig.type}`);
        }
        // Step 1: Create configuration files
        const configFiles = await createConfigFiles(options.projectRoot, projectConfig);
        result.filesCreated.push(...configFiles);
        // Step 2: Update package.json
        const packageJsonUpdate = updatePackageJson(options.projectRoot, {
            addScripts: true,
            installDependencies: options.installDependencies !== false,
        });
        result.scriptsAdded.push(...packageJsonUpdate.scriptsAdded);
        if (options.verbose && packageJsonUpdate.scriptsAdded.length > 0) {
            console.log(`[Setup] Added ${packageJsonUpdate.scriptsAdded.length} npm scripts`);
        }
        // Step 3: Install dependencies
        if (options.installDependencies !== false) {
            const depsToInstall = packageJsonUpdate.dependenciesToInstall;
            if (Object.keys(depsToInstall).length > 0) {
                await installDependencies(options.projectRoot, depsToInstall, options.verbose);
                result.dependenciesInstalled.push(...Object.keys(depsToInstall));
            }
        }
        // Step 4: Setup Git hooks (optional)
        if (options.setupHooks === true) {
            const hookResult = setupAllHooks(options.projectRoot);
            if (!hookResult.success) {
                result.errors?.push(...hookResult.errors);
                result.status = 'partial';
            }
            // Mark hooks as part of setup
            result.filesCreated.push('.husky/pre-commit', '.husky/commit-msg', 'commitlint.config.js');
        }
        // Generate next steps
        result.nextSteps = generateNextSteps(projectConfig, result);
        if (options.verbose) {
            console.log(`[Setup] Setup complete! Status: ${result.status}`);
        }
        return result;
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        result.status = 'failure';
        result.errors?.push(message);
        return result;
    }
}
/**
 * Create configuration files
 */
async function createConfigFiles(projectRoot, projectConfig) {
    const filesCreated = [];
    // Check for existing configs
    if (projectConfig.existingConfigs.knip) {
        console.log('[Setup] knip.json already exists, skipping');
    }
    else {
        // Create knip.json
        const knipConfig = generateKnipConfigJSON(projectConfig);
        const knipPath = resolve(projectRoot, 'knip.json');
        writeFileSync(knipPath, knipConfig);
        filesCreated.push('knip.json');
        console.log('[Setup] Created knip.json');
    }
    // Create typecoveragerc.json (always overwrite with updated config)
    const typeCoverageConfig = generateTypeCoverageConfigJSON(projectConfig);
    const typeCoveragePath = resolve(projectRoot, 'typecoveragerc.json');
    writeFileSync(typeCoveragePath, typeCoverageConfig);
    filesCreated.push('typecoveragerc.json');
    console.log('[Setup] Created typecoveragerc.json');
    // Create .lintstagedrc.json (always overwrite)
    const lintStagedConfig = generateLintStagedConfigJSON();
    const lintStagedPath = resolve(projectRoot, '.lintstagedrc.json');
    writeFileSync(lintStagedPath, lintStagedConfig);
    filesCreated.push('.lintstagedrc.json');
    console.log('[Setup] Created .lintstagedrc.json');
    // Note: ESLint config is not auto-created as it may conflict with existing configs
    if (!projectConfig.existingConfigs.eslint) {
        console.log('[Setup] ⚠️  ESLint config not found. Add these rules to your eslint.config.js:');
        console.log('  @typescript-eslint/no-redundant-type-constituents: warn');
        console.log('  @typescript-eslint/no-unused-vars: [warn, {argsIgnorePattern: "^_"}]');
    }
    return filesCreated;
}
/**
 * Install npm dependencies
 */
async function installDependencies(projectRoot, dependencies, verbose) {
    const deps = formatDependenciesForInstall(dependencies);
    if (verbose) {
        console.log(`[Setup] Installing ${deps.length} dependencies...`);
    }
    try {
        execSync(`npm install --save-dev ${deps.join(' ')}`, {
            cwd: projectRoot,
            stdio: verbose ? 'inherit' : 'ignore',
        });
        if (verbose) {
            console.log(`[Setup] Dependencies installed`);
        }
    }
    catch (error) {
        throw new Error(`Failed to install dependencies: ${error instanceof Error ? error.message : String(error)}`);
    }
}
/**
 * Generate next steps for user
 */
function generateNextSteps(projectConfig, result) {
    const steps = [];
    steps.push('Run: npm run dead-code to check for dead code');
    steps.push('Review findings and consider running: npm run dead-code:fix');
    if (result.scriptsAdded.includes('verify')) {
        steps.push('Use: npm run verify to run all quality checks');
    }
    if (!projectConfig.existingConfigs.eslint) {
        steps.push('⚠️  Update your ESLint config to include dead code detection rules');
    }
    steps.push('Configure pre-commit hooks: git commit -m "message"');
    steps.push('Read: npx dead-code-toolkit --help for more commands');
    return steps;
}
//# sourceMappingURL=installer.js.map