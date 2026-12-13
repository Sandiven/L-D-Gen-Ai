import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createApp } from '../src/app.js';
import { assignments } from '../src/routes.js';
import { cases } from '../scripts/cases.js';

test('all six endpoints validate input before invoking AI and handle empty results and failures', async (t) => {
  let calls = 0;
  const fakeAi = async (_config, input) => {
    calls += 1;
    const value = Object.values(input)[0];
    if (value === 'empty-output') return ' ';
    if (value === 'failed-upstream') throw new Error('provider failure');
    return ' Test response ';
  };
  const server = createApp({ generate: fakeAi, evaluate: fakeAi, runAgent: fakeAi }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));
  const base = 'http://127.0.0.1:' + server.address().port;
  const post = (path, body) => fetch(base + path, {
    method: 'POST', body, headers: { 'Content-Type': 'application/json' },
  });

  for (const [path, requests] of Object.entries(cases)) {
    await t.test(path, async () => {
      for (const [payload, expectation] of requests) {
        const previousCalls = calls;
        const response = await post(path, JSON.stringify(payload));
        if (expectation === 400) {
          assert.equal(response.status, 400);
          assert.equal(calls, previousCalls);
        } else {
          assert.equal(response.status, 200);
          assert.deepEqual(await response.json(), { response: 'Test response' });
          assert.equal(calls, previousCalls + 1);
        }
      }
      assert.equal((await post(path, '{}')).status, 400);
    });
  }

  for (const prompt of ['empty-output', 'failed-upstream']) {
    assert.equal((await post('/helpdesk/chat', JSON.stringify({ prompt }))).status, 502);
  }
  assert.equal((await post('/helpdesk/chat', '{')).status, 400);
});

test('custom tools use the fictional data and deterministic calculations', () => {
  const tools = new Map(assignments.flatMap((assignment) => assignment.tools ?? [])
    .filter((entry) => entry !== 'search').map((entry) => [entry.name, entry.run]));
  assert.match(tools.get('get_university_information')({ topic: ' Fees ' }).information, /December 5/);
  assert.equal(tools.get('get_university_information')({ topic: 'unknown' }).information, null);
  assert.equal(tools.get('get_total_expenses')().total, 13500);
  assert.equal(tools.get('get_category_expenses')({ category: ' food ' }).amount, 2200);
  assert.equal(tools.get('get_category_expenses')({ category: 'rent' }).amount, null);
  assert.equal(tools.get('get_expense_breakdown')().shopping, 5500);
  assert.equal(tools.get('get_budget_status')({}).remaining, 6500);
  assert.equal(tools.get('get_budget_status')({ proposedAmount: 8000 }).amountOverBudget, 1500);
  assert.deepEqual(tools.get('filter_products')({ category: 'laptop', maxPrice: 60000, minRamGB: 16 })
    .map(({ name, stock }) => [name, stock]), [['ASUS Vivobook', 5], ['Dell Inspiron', 0]]);
  assert.equal(tools.get('search_product')({ productName: ' macbook air ' }).product.price, 90000);
  assert.equal(tools.get('check_stock')({ productName: 'Dell Inspiron' }).available, false);
});
