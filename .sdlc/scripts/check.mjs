#!/usr/bin/env node
/**
 * Local deterministic SDLC check runner for Jewelglass Arcade.
 *
 * Usage:
 *   node .sdlc/scripts/check.mjs            # Fast checks: JS syntax, JSON validity, bundle SHA-256 parity, secret hygiene
 *   node .sdlc/scripts/check.mjs --flutter  # Also run flutter analyze and flutter test
 *   node .sdlc/scripts/check.mjs --rtp      # Also run 1,000,000-spin slot RTP simulation
 *   node .sdlc/scripts/check.mjs --all      # Run all checks
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..', '..');
const GUARDS_PATH = path.join(ROOT, '.sdlc', 'guards.json');

const args = new Set(process.argv.slice(2));
const runFlutter = args.has('--flutter') || args.has('--all');
const runRtp = args.has('--rtp') || args.has('--all');

const results = [];

function record(name, status, detail, ms) {
  results.push({ name, status, detail, ms });
  const tag = status === 'PASS' ? '[PASS]' : status === 'SKIP' ? '[SKIP]' : '[FAIL]';
  console.log(`${tag} ${name} (${ms}ms) - ${detail}`);
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

function runCmd(command, commandArgs, cwd) {
  const isWin = process.platform === 'win32';
  const res = spawnSync(command, commandArgs, {
    cwd,
    encoding: 'utf8',
    shell: isWin && (command === 'flutter' || command.endsWith('.bat') || command.endsWith('.cmd')),
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return res;
}

const guards = JSON.parse(fs.readFileSync(GUARDS_PATH, 'utf8'));
const appRoot = path.join(ROOT, guards.active_app_root || 'jewelglass-arcade');

// 1. Validate JSON files
{
  const t0 = Date.now();
  const jsonFiles = [
    path.join(ROOT, '.sdlc', 'guards.json'),
    path.join(ROOT, '.sdlc', 'capabilities.json'),
    path.join(appRoot, 'catalog.json'),
  ];
  const failures = [];
  for (const f of jsonFiles) {
    try {
      JSON.parse(fs.readFileSync(f, 'utf8'));
    } catch (err) {
      failures.push(`${path.relative(ROOT, f)}: ${err.message}`);
    }
  }
  if (failures.length === 0) {
    record('json-valid', 'PASS', `${jsonFiles.length}/${jsonFiles.length} JSON files valid`, Date.now() - t0);
  } else {
    record('json-valid', 'FAIL', failures.join('; '), Date.now() - t0);
  }
}

// 2. JS syntax check (node --check)
{
  const t0 = Date.now();
  const jsFiles = [
    path.join(appRoot, 'assets', 'game', 'game.js'),
    path.join(appRoot, 'assets', 'game', 'engine-v2.js'),
    path.join(appRoot, 'assets', 'game', 'rewards-v2.js'),
  ];
  const failures = [];
  for (const f of jsFiles) {
    if (!fs.existsSync(f)) {
      failures.push(`missing ${path.relative(ROOT, f)}`);
      continue;
    }
    const res = runCmd(process.execPath, ['--check', f], appRoot);
    if (res.status !== 0) {
      failures.push(`${path.relative(ROOT, f)}: ${(res.stderr || res.stdout || 'syntax error').trim()}`);
    }
  }
  if (failures.length === 0) {
    record('js-syntax', 'PASS', `${jsFiles.length}/${jsFiles.length} JS bundles syntax-checked`, Date.now() - t0);
  } else {
    record('js-syntax', 'FAIL', failures.join('; '), Date.now() - t0);
  }
}

// 3. Bundle SHA-256 parity across existing sync_bundles
{
  const t0 = Date.now();
  const allBundles = (guards.sync_bundles || []).map((rel) => path.join(ROOT, rel));
  const bundles = allBundles.filter((b) => fs.existsSync(b));
  const coreFiles = ['index.html', 'game.js', 'engine-v2.js', 'rewards-v2.js', 'styles.css'];
  const mismatches = [];

  if (bundles.length < 2) {
    record('bundle-sync', 'SKIP', 'only 1 bundle present (build/ exports not generated yet)', Date.now() - t0);
  } else {
    const baseDir = bundles[0];
    for (const relFile of coreFiles) {
      const baseFile = path.join(baseDir, relFile);
      if (!fs.existsSync(baseFile)) {
        mismatches.push(`missing base ${path.relative(ROOT, baseFile)}`);
        continue;
      }
      const baseHash = sha256File(baseFile);
      for (let i = 1; i < bundles.length; i++) {
        const targetFile = path.join(bundles[i], relFile);
        if (!fs.existsSync(targetFile)) {
          mismatches.push(`missing ${path.relative(ROOT, targetFile)}`);
          continue;
        }
        const targetHash = sha256File(targetFile);
        if (targetHash !== baseHash) {
          mismatches.push(`hash mismatch ${path.relative(ROOT, targetFile)}`);
        }
      }
    }
    const catalogSrc = path.join(appRoot, 'catalog.json');
    if (!fs.existsSync(catalogSrc)) {
      mismatches.push(`missing ${path.relative(ROOT, catalogSrc)}`);
    } else {
      const catHash = sha256File(catalogSrc);
      for (let i = 1; i < bundles.length; i++) {
        const targetCat = path.join(bundles[i], 'catalog.json');
        if (!fs.existsSync(targetCat)) mismatches.push(`missing ${path.relative(ROOT, targetCat)}`);
        else if (sha256File(targetCat) !== catHash) mismatches.push(`hash mismatch ${path.relative(ROOT, targetCat)}`);
      }
    }
    if (mismatches.length === 0) {
      record('bundle-sync', 'PASS', `${coreFiles.length + 1} core files (incl. catalog.json) match SHA-256 across ${bundles.length} bundles`, Date.now() - t0);
    } else {
      record('bundle-sync', 'FAIL', mismatches.join('; '), Date.now() - t0);
    }
  }
}

// 4. Secret-leak hygiene in web bundles and .sdlc/
{
  const t0 = Date.now();
  const checkDirs = [
    ...(guards.sync_bundles || []).map((rel) => path.join(ROOT, rel)),
    path.join(ROOT, '.sdlc'),
  ];
  const forbiddenNames = /^(key\.properties|\.env(\..+)?|.*\.(keystore|jks|p12|pem))$/i;
  const found = [];

  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (forbiddenNames.test(entry.name)) {
        found.push(path.relative(ROOT, full));
      }
    }
  }

  for (const d of checkDirs) walk(d);

  if (found.length === 0) {
    record('secret-hygiene', 'PASS', 'no keystore/key.properties/.env files in web bundles or .sdlc', Date.now() - t0);
  } else {
    record('secret-hygiene', 'FAIL', `forbidden files found: ${found.join(', ')}`, Date.now() - t0);
  }
}

// 5. Optional Flutter checks (--flutter or --all)
if (runFlutter) {
  {
    const t0 = Date.now();
    const res = runCmd('flutter', ['analyze'], appRoot);
    if (res.status === 0) {
      record('flutter-analyze', 'PASS', '0 issues', Date.now() - t0);
    } else {
      const tail = (res.stdout || res.stderr || '').trim().split(/\r?\n/).slice(-4).join(' | ');
      record('flutter-analyze', 'FAIL', tail || `exit ${res.status}`, Date.now() - t0);
    }
  }
  {
    const t0 = Date.now();
    const res = runCmd('flutter', ['test'], appRoot);
    if (res.status === 0) {
      const lastLine = (res.stdout || '').trim().split(/\r?\n/).slice(-1)[0] || 'passed';
      record('flutter-test', 'PASS', lastLine, Date.now() - t0);
    } else {
      const tail = (res.stdout || res.stderr || '').trim().split(/\r?\n/).slice(-4).join(' | ');
      record('flutter-test', 'FAIL', tail || `exit ${res.status}`, Date.now() - t0);
    }
  }
} else {
  record('flutter-analyze', 'SKIP', 'pass --flutter or --all to run', 0);
  record('flutter-test', 'SKIP', 'pass --flutter or --all to run', 0);
}

// 6. Optional Slot RTP simulation (--rtp or --all)
if (runRtp) {
  const t0 = Date.now();
  const simPath = path.join(appRoot, 'scripts', 'simulate_slots.mjs');
  if (!fs.existsSync(simPath)) {
    record('slot-rtp-sim', 'FAIL', `missing ${path.relative(ROOT, simPath)}`, Date.now() - t0);
  } else {
    const res = runCmd(process.execPath, [simPath], appRoot);
    if (res.status === 0) {
      const lines = (res.stdout || '').trim().split(/\r?\n/);
      record('slot-rtp-sim', 'PASS', lines[lines.length - 1] || 'simulation passed', Date.now() - t0);
    } else {
      const tail = (res.stderr || res.stdout || '').trim().split(/\r?\n/).slice(-3).join(' | ');
      record('slot-rtp-sim', 'FAIL', tail || `exit ${res.status}`, Date.now() - t0);
    }
  }
} else {
  record('slot-rtp-sim', 'SKIP', 'pass --rtp or --all to run', 0);
}

const failed = results.filter((r) => r.status === 'FAIL');
console.log(`\nSummary: ${results.filter((r) => r.status === 'PASS').length} PASS, ${failed.length} FAIL, ${results.filter((r) => r.status === 'SKIP').length} SKIP`);
process.exit(failed.length === 0 ? 0 : 1);
