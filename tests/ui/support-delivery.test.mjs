import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { runInNewContext } from 'node:vm';

// Exercise the route without a network connection or a Sanity write token.
function fixture(createTicket) {
  const logs = [];
  const record = (...args) => logs.push(args);
  const module = { exports: {} };
  const source = readFileSync('src/app/api/support/route.ts', 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  runInNewContext(code, {
    exports: module.exports,
    console: { log: record, warn: record, error: record },
    require(name) {
      if (name === 'next/server') return { NextResponse: Response };
      if (name === '@/lib/support/tickets') return { createTicket };
      throw Error('Unexpected dependency');
    },
  });
  return { logs, post: body => module.exports.POST({ json: async () => body, headers: new Headers() }) };
}

const fields = { name: 'Example', email: 'private@example.invalid', message: 'Private draft' };

test('a failed support write reports failure without logging the request or exception details', async () => {
  const { post, logs } = fixture(() => { throw Error(fields.email); });
  for (const channel of ['form', 'concierge']) {
    const result = await post({ ...fields, channel });
    assert.equal(result.status, 503);
    assert.equal((await result.json()).stored, false);
  }
  assert.doesNotMatch(JSON.stringify(logs), /private|Example/i);
});

test('support requires valid fields and returns a reference only after saving the ticket', async () => {
  let count = 0;
  const { post, logs } = fixture(async () => {
    count++;
    return { ticketNumber: 'QA-REF', attachmentSaved: false };
  });
  for (const input of [null, {}, { ...fields, email: 1 }, { ...fields, message: '' }]) {
    assert.equal((await post(input)).status, 400);
  }
  assert.equal(count, 0);
  const result = await post(fields);
  assert.equal(result.status, 201);
  assert.deepEqual(await result.json(), { success: true, stored: true, ticketNumber: 'QA-REF', attachmentSaved: false });
  assert.equal(count, 1);
  assert.doesNotMatch(JSON.stringify(logs), /private|Example/i);
});
