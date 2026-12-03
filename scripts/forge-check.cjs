/**
 * Local stand-in for the part of `forge lint` that does not need an Atlassian login.
 * The Forge CLI 16 command itself refuses to run until `forge login`.
 * This script validates manifest.yml with @forge/manifest and runs the client-side
 * linters from @forge/lint. It does not run the server-side lint pass.
 */
const fs = require('fs');
const path = require('path');
const YAML = require('yaml');
const { validate } = require('@forge/manifest');
const { lint, problemCount } = require('@forge/cli/node_modules/@forge/lint');

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (/\.tsx?$/.test(entry.name)) acc.push(full);
  }
  return acc;
}

function printProblems(results) {
  let errors = 0;
  for (const result of results) {
    if (!result.errors?.length && !result.warnings?.length) continue;
    console.log(result.file);
    for (const problem of result.errors || []) {
      errors += 1;
      console.log(`  error ${problem.line}:${problem.column} ${problem.message}`);
    }
    for (const problem of result.warnings || []) {
      console.log(`  warning ${problem.line}:${problem.column} ${problem.message}`);
    }
  }
  return errors;
}

async function main() {
  const manifestResult = await validate(false, 'manifest.yml');
  if (!manifestResult.success) {
    console.error('manifest.yml failed Forge schema validation:');
    for (const error of manifestResult.errors || []) {
      console.error(`- ${error.message}`);
    }
    process.exit(1);
  }
  console.log('manifest.yml passed @forge/manifest validation.');

  const manifest = YAML.parse(fs.readFileSync('manifest.yml', 'utf8'));
  const logger = { info() {}, warn() {}, error() {}, verbose() {}, debug() {} };
  const statsig = {
    getDeprecatedRuntimes: async () => [],
    checkGate: async () => false,
    getExperiment: async () => ({ get: () => undefined }),
  };
  const results = await lint(walk('src'), manifest, 'development', logger, statsig, {
    linter: { mode: 'client-side' },
  });
  const printed = printProblems(results);
  const counts = problemCount(results);
  if (printed || counts.errors || counts.approvals) {
    console.error(`Forge client-side lint failed: ${counts.errors} error(s), ${counts.approvals} approval(s).`);
    process.exit(1);
  }
  console.log('Forge client-side linters reported no issues.');
  console.log('After forge login, also run: forge lint');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
