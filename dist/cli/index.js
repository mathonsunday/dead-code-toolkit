#!/usr/bin/env node
/**
 * CLI entry point for dead code toolkit
 * Provides command-line interface for analysis and fixing
 */
import { Command } from 'commander';
import { resolve } from 'path';
import { analyzeDeadCode } from '../src/analyzer.js';
import { createJSONReport, formatJSONReport, createLLMSummary } from '../src/reporters/jsonReporter.js';
import { setupProject } from '../src/setup/installer.js';
const program = new Command();
program
    .name('dead-code-toolkit')
    .description('Comprehensive dead code detection and cleanup for TypeScript projects')
    .version('0.1.0');
/**
 * analyze command - run dead code analysis
 */
program
    .command('analyze')
    .description('Analyze project for dead code')
    .option('-p, --path <path>', 'Project root directory', process.cwd())
    .option('--checks <list>', 'Comma-separated list of checks to run (knip,typescript,all)', 'all')
    .option('--fix', 'Automatically fix issues')
    .option('--dry-run', 'Show what would be fixed without modifying files')
    .option('--json', 'Output as JSON')
    .option('--summary', 'Output brief summary')
    .option('-v, --verbose', 'Verbose output')
    .action(async (options) => {
    const projectRoot = resolve(options.path);
    // Parse checks
    const checks = options.checks === 'all' ? undefined : options.checks.split(',').map((c) => c.trim());
    if (options.verbose) {
        console.log(`[Dead Code Toolkit] Starting analysis...`);
    }
    try {
        const result = await analyzeDeadCode({
            projectRoot,
            checks: checks,
            fix: options.fix && !options.dryRun,
            verbose: options.verbose,
        });
        if (options.json) {
            // Output as JSON
            const report = createJSONReport(result);
            console.log(formatJSONReport(report));
        }
        else if (options.summary) {
            // Output brief summary
            const summary = createLLMSummary(result);
            console.log(summary.summary);
            console.log('\nAction items:');
            for (const item of summary.actionItems) {
                console.log(`  • ${item}`);
            }
        }
        else {
            // Output human-readable format
            console.log('\n📊 Dead Code Analysis Results');
            console.log('═'.repeat(50));
            console.log(`\nStatus: ${result.status.toUpperCase()}`);
            console.log(`Total Issues: ${result.summary.totalIssues}`);
            console.log(`Fixable: ${result.summary.fixableCount}`);
            console.log(`Execution Time: ${result.executionTime}ms`);
            if (result.summary.totalIssues > 0) {
                console.log('\nIssues by Category:');
                for (const [category, count] of Object.entries(result.summary.byCategory)) {
                    console.log(`  • ${category}: ${count}`);
                }
                console.log('\nTop Issues:');
                for (const finding of result.findings.slice(0, 5)) {
                    console.log(`  ${finding.severity.toUpperCase()} [${finding.source}] ${finding.file}`);
                    console.log(`    ${finding.message}`);
                    if (finding.suggestion) {
                        console.log(`    💡 ${finding.suggestion}`);
                    }
                }
                if (result.findings.length > 5) {
                    console.log(`  ... and ${result.findings.length - 5} more`);
                }
            }
            else {
                console.log('\n✅ No dead code detected!');
            }
            console.log('\n📋 Recommendations:');
            const recommendations = createLLMSummary(result).actionItems;
            for (const rec of recommendations) {
                console.log(`  • ${rec}`);
            }
        }
        // Exit with appropriate code
        process.exit(result.status === 'success' || result.status === 'partial' ? 0 : 1);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        console.error(`\n❌ Analysis failed: ${message}`);
        process.exit(1);
    }
});
/**
 * setup command - automated setup
 */
program
    .command('setup')
    .description('Setup dead code detection in a project')
    .option('-p, --path <path>', 'Project root directory', process.cwd())
    .option('--hooks', 'Install pre-commit hooks (optional)')
    .option('--no-install', 'Skip dependency installation')
    .option('-v, --verbose', 'Verbose output')
    .action(async (options) => {
    const projectRoot = resolve(options.path);
    console.log('\n🚀 Setting up Dead Code Toolkit');
    console.log('═'.repeat(50));
    try {
        const result = await setupProject({
            projectRoot,
            setupHooks: options.hooks === true,
            installDependencies: options.noInstall !== true,
            verbose: options.verbose,
        });
        if (result.status === 'failure') {
            console.error('\n❌ Setup failed:');
            for (const error of result.errors || []) {
                console.error(`  • ${error}`);
            }
            process.exit(1);
        }
        console.log('\n✅ Setup Complete!');
        if (result.filesCreated.length > 0) {
            console.log('\n📄 Files created:');
            for (const file of result.filesCreated) {
                console.log(`  • ${file}`);
            }
        }
        if (result.scriptsAdded.length > 0) {
            console.log('\n📝 Scripts added to package.json:');
            for (const script of result.scriptsAdded) {
                console.log(`  • npm run ${script}`);
            }
        }
        if (result.dependenciesInstalled.length > 0) {
            console.log('\n📦 Dependencies installed:');
            for (const dep of result.dependenciesInstalled) {
                console.log(`  • ${dep}`);
            }
        }
        if (result.nextSteps.length > 0) {
            console.log('\n📋 Next steps:');
            for (const step of result.nextSteps) {
                console.log(`  • ${step}`);
            }
        }
        if (result.errors && result.errors.length > 0) {
            console.log('\n⚠️  Warnings:');
            for (const error of result.errors) {
                console.log(`  • ${error}`);
            }
        }
        process.exit(result.status === 'success' || result.status === 'partial' ? 0 : 1);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        console.error(`\n❌ Setup failed: ${message}`);
        process.exit(1);
    }
});
/**
 * check command - run individual checks
 */
program
    .command('check:knip')
    .description('Run only Knip analysis')
    .option('-p, --path <path>', 'Project root directory', process.cwd())
    .option('-v, --verbose', 'Verbose output')
    .action(async (options) => {
    const result = await analyzeDeadCode({
        projectRoot: resolve(options.path),
        checks: ['knip'],
        verbose: options.verbose,
    });
    console.log(`Knip check: ${result.summary.totalIssues} issues found`);
    process.exit(result.status === 'failure' ? 1 : 0);
});
program
    .command('check:types')
    .description('Run only TypeScript type check')
    .option('-p, --path <path>', 'Project root directory', process.cwd())
    .option('-v, --verbose', 'Verbose output')
    .action(async (options) => {
    const result = await analyzeDeadCode({
        projectRoot: resolve(options.path),
        checks: ['typescript'],
        verbose: options.verbose,
    });
    console.log(`TypeScript check: ${result.summary.totalIssues} issues found`);
    process.exit(result.status === 'failure' ? 1 : 0);
});
program
    .command('check:eslint')
    .description('Run only ESLint analysis')
    .option('-p, --path <path>', 'Project root directory', process.cwd())
    .option('-v, --verbose', 'Verbose output')
    .action(async (options) => {
    const result = await analyzeDeadCode({
        projectRoot: resolve(options.path),
        checks: ['eslint'],
        verbose: options.verbose,
    });
    console.log(`ESLint check: ${result.summary.totalIssues} issues found`);
    process.exit(result.status === 'failure' ? 1 : 0);
});
// Parse command line arguments
program.parse(process.argv);
// Show help if no command
if (process.argv.length < 3) {
    program.outputHelp();
}
//# sourceMappingURL=index.js.map