#!/usr/bin/env node
/**
 * Python ↔ TypeScript parity harness.
 *
 * 1. Runs the Python CLI over the shared fixtures to produce the expected report.
 * 2. Runs the vitest parity test against that freshly generated report.
 *
 * With no python3 on PATH the committed golden file is used instead, so the
 * check still runs in a Node-only environment.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(here, '..');
const python = process.env.PYTHON ?? 'python3';

const probe = spawnSync(python, ['--version'], { encoding: 'utf8' });
const tempDir = mkdtempSync(path.join(tmpdir(), 'voxel-parity-'));
const expectedPath = path.join(tempDir, 'python-expected.json');
const env = { ...process.env };

try {
  if (probe.status === 0) {
    console.log(`Using ${(probe.stdout || probe.stderr).trim()} for the expected report.`);
    const exported = spawnSync(python, [path.join(here, 'export_expected.py'), expectedPath], {
      encoding: 'utf8',
      cwd: webRoot,
    });
    if (exported.status !== 0) {
      console.error('Python export failed:\n' + (exported.stderr || exported.stdout));
      process.exit(exported.status ?? 1);
    }
    env.PARITY_EXPECTED = expectedPath;
  } else {
    console.warn('python3 not found — comparing against the committed golden report instead.');
    delete env.PARITY_EXPECTED;
  }

  const vitest = spawnSync('npx', ['vitest', 'run', 'src/lib/audit.parity.test.ts'], {
    cwd: webRoot,
    stdio: 'inherit',
    env,
  });
  process.exit(vitest.status ?? 1);
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
