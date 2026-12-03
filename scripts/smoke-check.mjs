#!/usr/bin/env node
/**
 * Executive Match — Pre-Flight Environment & Live Deployment Smoke Suite
 *
 * Usage:
 *   node scripts/smoke-check.mjs --preflight
 *   node scripts/smoke-check.mjs --api=https://api.example.com/api/v1 --web=https://example.com
 */

import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

function parseArgs(argv) {
  const args = {
    preflight: false,
    api: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1',
    web: process.env.WEB_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    origin: '',
  };

  for (const raw of argv.slice(2)) {
    if (raw === '--preflight') args.preflight = true;
    else if (raw.startsWith('--api=')) args.api = raw.slice('--api='.length).replace(/\/+$/, '');
    else if (raw.startsWith('--web=')) args.web = raw.slice('--web='.length).replace(/\/+$/, '');
    else if (raw.startsWith('--origin=')) args.origin = raw.slice('--origin='.length).replace(/\/+$/, '');
  }

  if (!args.origin) args.origin = args.web;
  return args;
}

function loadLocalEnvFallback() {
  const envPath = resolve(process.cwd(), '.env');
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx <= 0) continue;
    const key = trimmed.slice(0, idx).trim();
    let val = trimmed.slice(idx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function runPreflightChecks() {
  loadLocalEnvFallback();
  const failures = [];
  const warnings = [];

  const dbUrl = process.env.DATABASE_URL || '';
  if (!dbUrl || !dbUrl.startsWith('postgres')) {
    failures.push('DATABASE_URL must be a valid PostgreSQL connection string.');
  }

  const authSecret = process.env.AUTH_SECRET || '';
  if (authSecret.length < 32 || authSecret.includes('REPLACE_WITH')) {
    failures.push('AUTH_SECRET must be set and at least 32 non-placeholder characters.');
  }

  const webUrl = process.env.WEB_URL || process.env.NEXT_PUBLIC_APP_URL || '';
  if (!webUrl || !/^https?:\/\//.test(webUrl)) {
    failures.push('WEB_URL / NEXT_PUBLIC_APP_URL must start with http:// or https://.');
  }

  const isProd = process.env.NODE_ENV === 'production';
  if (isProd && webUrl.startsWith('http://')) {
    warnings.push('NODE_ENV=production with non-HTTPS WEB_URL; browsers block Secure cookies over HTTP.');
  }
  if (!process.env.REDIS_URL) {
    warnings.push('REDIS_URL is unset; BullMQ background workers will boot in standby mode.');
  }
  if (!process.env.S3_ENDPOINT || !process.env.S3_BUCKET) {
    warnings.push('S3/R2 object storage vars not configured; resume uploads require storage credentials.');
  }
  if (!process.env.OPENAI_API_KEY) {
    warnings.push('OPENAI_API_KEY unset; semantic matching will fall back to deterministic local vectors.');
  }

  console.log('\n[Preflight] Executive Match Deployment Readiness Check');
  console.log('--------------------------------------------------------');
  for (const w of warnings) console.warn(`  [WARN] ${w}`);
  for (const f of failures) console.error(`  [FAIL] ${f}`);

  if (failures.length === 0) {
    console.log('  [PASS] Core runtime & security configuration validated.\n');
    return 0;
  }

  console.error(`\n[Preflight] Failed with ${failures.length} blocking error(s).\n`);
  return 1;
}

async function runCheck(label, fn) {
  const start = Date.now();
  try {
    const detail = await fn();
    const ms = Date.now() - start;
    console.log(`  [PASS] ${label} (${ms}ms)${detail ? ` — ${detail}` : ''}`);
    return true;
  } catch (err) {
    const ms = Date.now() - start;
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`  [FAIL] ${label} (${ms}ms) — ${msg}`);
    return false;
  }
}

async function runLiveSmoke(args) {
  console.log(`\n[Smoke Suite] API: ${args.api} | Web: ${args.web}`);
  console.log('-------------------------------------------------------------------');

  const results = [];

  results.push(
    await runCheck('API Liveness Probe (/health/live)', async () => {
      const res = await fetch(`${args.api}/health/live`);
      if (res.status !== 200) throw new Error(`Expected 200, received ${res.status}`);
      const json = await res.json();
      if (json.status !== 'ok') throw new Error(`Unexpected payload: ${JSON.stringify(json)}`);
      return `uptime=${json.uptimeSeconds ?? '?'}s`;
    }),
  );

  results.push(
    await runCheck('API Readiness Probe (/health/ready)', async () => {
      const res = await fetch(`${args.api}/health/ready`);
      if (res.status !== 200) throw new Error(`Expected 200, received ${res.status}`);
      const json = await res.json();
      if (json.status !== 'ready') throw new Error(`Unexpected status: ${json.status}`);
      return `dbLatency=${json.database?.latencyMs ?? '?'}ms`;
    }),
  );

  results.push(
    await runCheck('Public Jobs Discovery (/public/jobs)', async () => {
      const res = await fetch(`${args.api}/public/jobs`, {
        headers: { Origin: args.origin },
      });
      if (res.status !== 200) throw new Error(`Expected 200, received ${res.status}`);
      const allowCreds = res.headers.get('access-control-allow-credentials');
      if (allowCreds !== 'true') {
        throw new Error(`Missing Access-Control-Allow-Credentials: true for origin ${args.origin}`);
      }
      const json = await res.json();
      const count = Array.isArray(json.items) ? json.items.length : 0;
      return `${count} published roles`;
    }),
  );

  results.push(
    await runCheck('SSE Stream Auth Guard (/workspaces/:slug/events/stream)', async () => {
      const res = await fetch(`${args.api}/workspaces/nonexistent/events/stream`);
      if (res.status !== 401) {
        throw new Error(`Expected 401 Unauthorized without cookie, received ${res.status}`);
      }
      return '401 blocked unauthenticated SSE';
    }),
  );

  for (const route of ['/', '/jobs', '/pricing', '/login']) {
    results.push(
      await runCheck(`Web Surface (${route})`, async () => {
        const res = await fetch(`${args.web}${route}`);
        if (res.status !== 200) throw new Error(`Expected 200, received ${res.status}`);
        return 'HTTP 200';
      }),
    );
  }

  const passed = results.filter(Boolean).length;
  const total = results.length;
  console.log(`\n[Smoke Suite] ${passed}/${total} checks passed.\n`);
  return passed === total ? 0 : 1;
}

const args = parseArgs(process.argv);
if (args.preflight) {
  process.exit(runPreflightChecks());
} else {
  const code = await runLiveSmoke(args);
  process.exit(code);
}
