# @mathonsunday/dead-code-toolkit

**Comprehensive dead code detection and cleanup toolkit for TypeScript projects**

Detects unused exports, files, dependencies, type errors, and more via Knip, TypeScript, ESLint, and custom analysis. Perfect for keeping TypeScript codebases clean and maintaining high code quality.

## Features

✨ **Multi-layered Detection**
- **Knip**: Unused exports, files, dependencies (symbol-level)
- **TypeScript**: Type errors and unused variables
- **ESLint**: Linting issues and redundant types
- **Type Coverage**: Measures properly typed code percentage (future)
- **Union Exhaustiveness**: Validates discriminated unions (future)

🔧 **Automated Setup**
- One-command project setup: `npx @mathonsunday/dead-code-toolkit setup`
- Detects project type (React, Node, full-stack)
- Generates optimal configurations
- Installs dependencies and Git hooks

🚀 **LLM-Friendly**
- Callable as an MCP tool for AI assistance
- Structured JSON output for easy interpretation
- Action items and recommendations
- Perfect for Claude, ChatGPT, and other LLMs

🛡️ **Pre-commit Prevention**
- Blocks commits with new dead code
- 4-stage validation (lint → type-check → dead-code → tests)
- Helpful error messages
- Easy skip option when needed

📊 **Reporting**
- Human-readable terminal output
- JSON format for programmatic use
- LLM-friendly summaries
- Detailed suggestions for fixes

## Installation

```bash
npm install --save-dev @mathonsunday/dead-code-toolkit
```

## Quick Start

### CLI Usage

**Analyze your project for dead code:**
```bash
npx dead-code-toolkit analyze
```

**Output as JSON (for LLMs):**
```bash
npx dead-code-toolkit analyze --json
```

**Get brief summary:**
```bash
npx dead-code-toolkit analyze --summary
```

**Specific checks:**
```bash
npx dead-code-toolkit analyze --checks knip,typescript
```

**Run individual checks:**
```bash
npx dead-code-toolkit check:knip
npx dead-code-toolkit check:types
```

### Programmatic Usage

```typescript
import { analyzeDeadCode, createJSONReport } from '@mathonsunday/dead-code-toolkit';

const result = await analyzeDeadCode({
  projectRoot: process.cwd(),
  checks: ['knip', 'typescript'],
  verbose: true,
});

console.log(`Found ${result.summary.totalIssues} issues`);
console.log(`${result.summary.fixableCount} can be auto-fixed`);

// Get JSON report for LLM consumption
const report = createJSONReport(result);
console.log(JSON.stringify(report, null, 2));
```

### Setup in New Project

**Automatic setup** (not yet implemented):
```bash
npx @mathonsunday/dead-code-toolkit setup
```

**Manual setup:**
```bash
# Install dependencies
npm install --save-dev knip typescript

# Create knip.json (from template)
# Create eslint.config.js (with dead code rules)
# Setup Husky hooks (optional)
```

## Configuration

The toolkit auto-detects your project structure and generates appropriate configs. You can override defaults:

**knip.json** - Symbol-level dead code detection
```json
{
  "entry": ["src/main.ts", "api/handler.ts"],
  "project": ["src/**/*.ts", "api/**/*.ts"],
  "ignore": ["dist/**", "node_modules/**"]
}
```

**ESLint rules** - Add to `eslint.config.js`:
```javascript
@typescript-eslint/no-redundant-type-constituents
@typescript-eslint/no-unused-vars
```

**package.json scripts:**
```json
{
  "scripts": {
    "dead-code": "knip",
    "dead-code:fix": "knip --fix",
    "dead-code:analyze": "dead-code-toolkit analyze",
    "verify": "npm run type-check && npm run lint && npm run dead-code"
  }
}
```

## Pre-commit Hooks

The toolkit can setup automated checks via Husky:

```bash
# Install Husky
npx husky install
npx husky add .husky/pre-commit "npm run verify"
```

**4-stage pre-commit validation:**
1. **lint-staged** - ESLint + Prettier on staged files
2. **Type Check** - Full TypeScript compilation
3. **Dead Code** - Knip analysis
4. **Tests** - Jest/Vitest

If any stage fails, the commit is blocked with helpful guidance.

## LLM Integration

Use with Claude or other LLMs as an MCP tool:

```typescript
// In your tool registry
const deadCodeTool = {
  name: 'dead_code_analysis',
  description: 'Analyze TypeScript project for dead code',
  execute: async (input) => {
    const result = await analyzeDeadCode({
      projectRoot: input.projectRoot,
      checks: input.checks || ['knip', 'typescript'],
    });
    return createJSONReport(result);
  },
};
```

**LLM Workflow:**
1. User: "Help clean up dead code"
2. LLM: Calls `dead_code_analysis` tool
3. Tool: Returns structured findings
4. LLM: Interprets results and guides user
5. User: Approves fixes
6. LLM: Applies changes

## Architecture

### Checker Layers

| Layer | Detection Method | Scope |
|-------|-----------------|-------|
| **Knip** | Symbol analysis | Exports, files, dependencies |
| **TypeScript** | Type compiler | Type errors, unused variables |
| **ESLint** | Linting rules | Unused variables, redundant types |
| **Type Coverage** | AST analysis | Code with implicit `any` |
| **Exhaustiveness** | Pattern matching | Unhandled union variants |

### Finding Categories

- `unused-export` - Exported but never used
- `unused-file` - File never imported
- `unused-dependency` - Package in package.json but unused
- `type-error` - TypeScript compilation error
- `unused-var` - Variable declared but never used
- `unused-param` - Function parameter never used
- `redundant-type` - Union with overlapping members
- `union-issue` - Discriminated union not exhaustively handled

## Known Limitations

1. **Semantic dead code** - Cannot detect if code serves no business purpose
2. **Dynamic imports** - May miss `import(`./${variant}`)`
3. **Reflection** - Runtime string-based access not tracked
4. **Cross-project usage** - Only analyzes within single project
5. **Performance** - May be slow on 100k+ LOC projects (optimization in progress)

## Troubleshooting

**"Knip not installed"**
```bash
npm install --save-dev knip
```

**"TypeScript not found"**
```bash
npm install --save-dev typescript
```

**"No issues found but I think there's dead code"**
- Run with `--verbose` flag for detailed output
- Check `knip.json` entry points are correct
- Verify project structure matches config

**"Pre-commit hook is blocking my commit"**
```bash
# Skip hooks temporarily
git commit --no-verify

# Fix and try again
npm run dead-code:fix
git add .
git commit -m "chore: cleanup dead code"
```

## API Reference

### `analyzeDeadCode(options)`

Main analysis function.

**Options:**
- `projectRoot` (string, required) - Path to project
- `checks` (CheckType[], optional) - Checks to run
- `fix` (boolean, optional) - Auto-fix issues
- `verbose` (boolean, optional) - Detailed logging

**Returns:** Promise<AnalysisResult>

### `fixFindings(findings, options)`

Apply fixes to findings.

**Options:**
- `dryRun` (boolean, optional) - Don't modify files
- `verbose` (boolean, optional) - Detailed logging

### `createJSONReport(result)`

Convert analysis result to JSON for LLMs.

**Returns:** JSONReport with findings and recommendations

### `createLLMSummary(result)`

Generate concise summary for LLM interpretation.

**Returns:** LLMSummaryReport with actionable items

## Examples

### Example 1: CI/CD Integration

```yaml
# .github/workflows/dead-code.yml
name: Dead Code Check
on: [pull_request]

jobs:
  dead-code:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npx dead-code-toolkit analyze --json > report.json
      - uses: actions/upload-artifact@v3
        with:
          name: dead-code-report
          path: report.json
```

### Example 2: LLM-Guided Cleanup

```typescript
// In Claude or ChatGPT context
const findings = await analyzeDeadCode({
  projectRoot: '/path/to/project',
  checks: ['knip', 'typescript'],
});

const summary = createLLMSummary(findings);
// LLM sees: summary.actionItems with recommendations
// LLM can then guide user or apply fixes
```

### Example 3: Programmatic Filtering

```typescript
import { analyzeDeadCode } from '@mathonsunday/dead-code-toolkit';

const result = await analyzeDeadCode({
  projectRoot: process.cwd(),
});

// Get only auto-fixable issues
const fixable = result.findings.filter(f => f.fixable);

// Get only errors
const errors = result.findings.filter(f => f.severity === 'error');

// Group by file
const byFile = new Map();
for (const finding of result.findings) {
  if (!byFile.has(finding.file)) {
    byFile.set(finding.file, []);
  }
  byFile.get(finding.file).push(finding);
}
```

## Contributing

Contributions welcome! Areas for improvement:

- [ ] Implement `setup` command for automated configuration
- [ ] Add ESLint and type-coverage checkers
- [ ] Implement union exhaustiveness checking
- [ ] Add comprehensive test suite
- [ ] Improve performance for large projects
- [ ] Add more fix strategies

## License

MIT
