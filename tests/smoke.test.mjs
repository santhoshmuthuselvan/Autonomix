import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');
const backendDir = join(rootDir, 'backend');
const PORT = 4361;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const SAMPLE_UUID = '00000000-0000-4000-8000-000000000001';

describe('Repository structure, branding & migration checks', () => {
  it('contains required documentation, templates, and migration files', () => {
    const requiredFiles = [
      'README.md',
      'CONTRIBUTING.md',
      'CODE_OF_CONDUCT.md',
      'SECURITY.md',
      'CHANGELOG.md',
      'frontend/.env.example',
      'backend/.env.example',
      'frontend/public/autonomix.svg',
      'supabase/migrations/20261219000000_init_mvp.sql',
      'supabase/README.md',
    ];
    for (const rel of requiredFiles) {
      assert.equal(existsSync(join(rootDir, rel)), true, `Missing ${rel}`);
    }
  });

  it('removed unused Vite and React scaffold icons', () => {
    assert.equal(existsSync(join(rootDir, 'frontend/public/vite.svg')), false);
    assert.equal(existsSync(join(rootDir, 'frontend/src/assets/react.svg')), false);
  });

  it('builds frontend with Autonomix branding', () => {
    const indexPath = join(rootDir, 'frontend/dist/index.html');
    assert.equal(existsSync(indexPath), true, 'Run frontend build before smoke tests');
    const html = readFileSync(indexPath, 'utf8');
    assert.match(html, /<title>Autonomix<\/title>/);
    assert.match(html, /autonomix\.svg/);
    assert.doesNotMatch(html, /vite\.svg|react\.svg/);
  });

  it('enables RLS and ownership policies on all MVP tables', () => {
    const sql = readFileSync(
      join(rootDir, 'supabase/migrations/20261219000000_init_mvp.sql'),
      'utf8',
    );
    assert.match(sql, /alter table public\.profiles enable row level security/i);
    assert.match(sql, /alter table public\.projects enable row level security/i);
    assert.match(sql, /alter table public\.tasks enable row level security/i);
    assert.match(sql, /auth\.uid\(\)/i);
    assert.match(sql, /projects_select_own/i);
    assert.match(sql, /projects_insert_own/i);
    assert.match(sql, /projects_update_own/i);
    assert.match(sql, /projects_delete_own/i);
    assert.match(sql, /tasks_select_own_project/i);
    assert.match(sql, /tasks_insert_own_project/i);
    assert.match(sql, /tasks_update_own_project/i);
    assert.match(sql, /tasks_delete_own_project/i);
  });
});

describe('Backend API smoke, CORS & authorization tests', () => {
  let server;

  before(async () => {
    const nextBin = join(backendDir, 'node_modules/.bin/next');
    assert.equal(existsSync(nextBin), true, 'Backend dependencies must be installed');
    assert.equal(existsSync(join(backendDir, '.next')), true, 'Run backend build before smoke tests');

    server = spawn(nextBin, ['start', '-H', '127.0.0.1', '-p', String(PORT)], {
      cwd: backendDir,
      stdio: 'ignore',
    });

    const deadline = Date.now() + 15000;
    while (Date.now() < deadline) {
      try {
        const res = await fetch(`${BASE_URL}/api/health`);
        if (res.ok) return;
      } catch {
        // Server still starting
      }
      await new Promise((r) => setTimeout(r, 200));
    }
    throw new Error(`Backend failed to start on ${BASE_URL} within 15s`);
  });

  after(() => {
    if (server && !server.killed) {
      server.kill('SIGTERM');
    }
  });

  it('GET /api/health returns healthy status payload', async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'healthy');
    assert.equal(body.service, 'Autonomix API');
    assert.equal(body.version, '0.1.0');
    assert.equal(Number.isNaN(Date.parse(body.timestamp)), false);
  });

  it('GET / and GET /:slug return welcome JSON', async () => {
    const rootRes = await fetch(`${BASE_URL}/`);
    assert.equal(rootRes.status, 200);
    assert.deepEqual(await rootRes.json(), { message: 'Hello world!' });

    const slugRes = await fetch(`${BASE_URL}/autonomix-test`);
    assert.equal(slugRes.status, 200);
    assert.deepEqual(await slugRes.json(), { message: 'Hello autonomix-test!' });
  });

  it('GET /nested/nonexistent/route returns 404', async () => {
    const res = await fetch(`${BASE_URL}/nested/nonexistent/route`);
    assert.equal(res.status, 404);
  });

  it('OPTIONS /api/projects returns CORS preflight headers', async () => {
    const res = await fetch(`${BASE_URL}/api/projects`, { method: 'OPTIONS' });
    assert.equal(res.status, 204);
    assert.ok(res.headers.get('access-control-allow-origin'));
    assert.match(res.headers.get('access-control-allow-methods') || '', /PATCH/);
    assert.match(res.headers.get('access-control-allow-methods') || '', /DELETE/);
  });

  it('rejects unauthenticated requests to all protected routes with 401', async () => {
    const protectedCalls = [
      ['GET', '/api/projects'],
      ['POST', '/api/projects'],
      ['GET', `/api/projects/${SAMPLE_UUID}`],
      ['PATCH', `/api/projects/${SAMPLE_UUID}`],
      ['DELETE', `/api/projects/${SAMPLE_UUID}`],
      ['GET', '/api/tasks'],
      ['POST', '/api/tasks'],
      ['GET', `/api/tasks/${SAMPLE_UUID}`],
      ['PATCH', `/api/tasks/${SAMPLE_UUID}`],
      ['DELETE', `/api/tasks/${SAMPLE_UUID}`],
      ['POST', '/api/auth/logout'],
    ];
    for (const [method, path] of protectedCalls) {
      const res = await fetch(`${BASE_URL}${path}`, { method });
      assert.equal(res.status, 401, `Expected 401 for ${method} ${path}, got ${res.status}`);
    }
  });

  it('validates auth register and login payloads with 400 before hitting Supabase', async () => {
    const badRegister = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', password: 'short' }),
    });
    assert.equal(badRegister.status, 400);

    const shortPw = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@example.com', password: '123' }),
    });
    assert.equal(shortPw.status, 400);

    const badJson = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    });
    assert.equal(badJson.status, 400);
  });
});
