import 'dotenv/config';
import { writeFile, mkdir } from 'node:fs/promises';
import { once } from 'node:events';
import { createApp } from '../src/app.js';
import { createAi } from '../src/ai.js';
import { cases } from './cases.js';

const required = ['GEMINI_API_KEY', 'GEMINI_MODEL', 'TAVILY_API_KEY'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  console.error('Configure the following settings before running the live suite:', missing.join(', '));
  process.exit(1);
}

const requestedPath = process.argv[2];
const selected = requestedPath ? { [requestedPath]: cases[requestedPath] } : cases;
if (requestedPath && !cases[requestedPath]) throw new Error('Unknown endpoint: ' + requestedPath);
const server = createApp(createAi(process.env)).listen(0, '127.0.0.1');
await once(server, 'listening');
const baseUrl = 'http://127.0.0.1:' + server.address().port;
const results = [];

try {
  for (const [path, requests] of Object.entries(selected)) {
    for (const [payload, expectation] of requests) {
      try {
        const response = await fetch(baseUrl + path, {
          method: 'POST', body: JSON.stringify(payload),
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(90_000),
        });
        const body = await response.json();
        const passed = typeof expectation === 'number'
          ? response.status === expectation
          : response.status === 200 && typeof body.response === 'string' && Boolean(body.response.trim())
            && (!expectation || expectation.test(body.response));

        results.push({ path, payload, status: response.status, body, passed });
        console.log(passed ? 'PASS' : 'FAIL', path, response.status);
      } catch {
        results.push({ path, payload, status: 'Request failed', body: {}, passed: false });
        console.log('FAIL', path, 'request failed');
      }
    }
  }
} finally {
  server.close();
}

const escape = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rows = results.map(({ path, payload, status, body, passed }) => `
  <section><h2>${escape(path)} · HTTP ${escape(status)} · ${passed ? 'PASS' : 'FAIL'}</h2>
  <h3>Request</h3><pre>${escape(JSON.stringify(payload, null, 2))}</pre>
  <h3>Response</h3><pre>${escape(JSON.stringify(body, null, 2))}</pre></section>`);
await mkdir('evidence', { recursive: true });
await writeFile('evidence/response-report.html', `<!doctype html><html lang="en"><meta charset="utf-8">
<title>Week 1 API results</title><style>
body{font:16px system-ui;color:#162538;max-width:920px;margin:40px auto;padding:0 20px}
section{border:1px solid #b7c6d5;border-radius:10px;margin:16px 0;padding:16px;break-inside:avoid}
pre{background:#eef4fa;padding:12px;white-space:pre-wrap;overflow-wrap:anywhere}
h2{font-size:18px} h3{font-size:15px}
</style><h1>Week 1 live API results</h1>${rows.join('')}</html>`);
if (results.some(({ passed }) => !passed)) process.exitCode = 1;
