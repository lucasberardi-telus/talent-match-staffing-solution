import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  CANDIDATES,
  MIN_RECORDS_FOR_RATES,
  buildReport,
  cliFetch,
  main,
  resolveCredentials,
  summariseError,
  validateInstanceUrl,
} from './salesforce-metadata.mjs';

// Synthetic responses only. Strings containing LEAK stand in for record content,
// labels, aliases or credentials that must never appear in default output.
const LEAK = 'LEAK-Zz9';
const TOKEN = `${LEAK}-token`;
const TOKEN_LOGIN = { instanceUrl: 'https://example.my.salesforce.com', accessToken: TOKEN };

// A describe entry whose label, help text and default value are LEAK strings, so
// a test notices if the report copies them.
function describedField(overrides) {
  return {
    label: `${LEAK} label`,
    nillable: true,
    custom: overrides.name.endsWith('__c'),
    calculated: false,
    filterable: true,
    referenceTo: [],
    relationshipName: null,
    picklistValues: [],
    inlineHelpText: LEAK,
    defaultValue: LEAK,
    ...overrides,
  };
}

const ASSIGNMENT_FIELDS = [
  describedField({ name: 'Id', type: 'id', nillable: false }),
  describedField({ name: 'pse__Status__c', type: 'picklist', picklistValues: [{ value: LEAK, label: LEAK }] }),
  describedField({ name: 'pse__Is_Active__c', type: 'boolean', nillable: false }),
  describedField({ name: 'pse__Notes__c', type: 'textarea', filterable: false }),
  describedField({ name: 'pse__Project__c', type: 'reference', referenceTo: ['pse__Proj__c'], relationshipName: 'pse__Project__r' }),
  describedField({ name: `Client_${LEAK}__c`, type: 'string' }),
];
const CONTACT_FIELDS = [
  describedField({ name: 'Id', type: 'id', nillable: false }),
  describedField({ name: 'Email', type: 'email' }),
  describedField({ name: 'pse__Is_Resource__c', type: 'boolean', nillable: false }),
];

// A stand-in for the Salesforce REST API that records every request. `describes`
// maps an object to its fields (any other object is not found); `counts` maps a
// COUNT() query to its result, or to an Error for a failed query. Every error body
// carries a LEAK message that the report must drop.
function fakeSalesforce({ counts = {}, describes = {} } = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url: String(url), method: init.method, redirect: init.redirect });
    const requestUrl = new URL(url);
    const respond = (status, body) => ({ ok: status < 400, status, json: async () => body });

    if (requestUrl.pathname === '/services/data/') return respond(200, [{ version: '61.0' }, { version: '62.0' }]);

    const describeMatch = requestUrl.pathname.match(/sobjects\/(\w+)\/describe$/);
    if (describeMatch) {
      const object = describeMatch[1];
      if (!describes[object]) return respond(404, [{ errorCode: 'NOT_FOUND', message: `${LEAK} ${object}` }]);
      return respond(200, { name: object, custom: object.endsWith('__c'), queryable: true, fields: describes[object] });
    }

    const soql = requestUrl.searchParams.get('q');
    if (soql in counts) {
      const result = counts[soql];
      return result instanceof Error
        ? respond(400, [{ errorCode: 'INVALID_FIELD', message: `${LEAK} quoted from the query` }])
        : respond(200, { totalSize: result, done: true, records: [] });
    }
    return respond(400, [{ errorCode: 'MALFORMED_QUERY', message: LEAK }]);
  };
  return { fetchImpl, calls };
}

// Small candidate sets, so each test shows exactly which fields it checks.
const assignmentOnly = {
  pse__Assignment__c: {
    contract: ['Id', 'pse__Status__c', 'pse__Is_Active__c', 'pse__Notes__c', 'pse__Project__c'],
    relationships: [{ field: 'pse__Project__c', relationshipName: 'pse__Project__r', target: 'pse__Proj__c' }],
    unconfirmed: ['pse__Absent__c'],
  },
};
const contactOnly = { Contact: { ...CANDIDATES.Contact, contract: ['Id', 'Email'], unconfirmed: [] } };

// --- Discovery covers the contracts -------------------------------------------

const CONTRACT_OBJECTS = {
  RESOURCE_CONTACT_FIELDS: 'Contact',
  RESOURCE_REQUEST_FIELDS: 'pse__Resource_Request__c',
  ASSIGNMENT_FIELDS: 'pse__Assignment__c',
  PROJECT_FIELDS: 'pse__Proj__c',
  SKILL_RATING_FIELDS: 'pse__Skill_Certification_Rating__c',
};

function contractFieldLists() {
  const source = readFileSync(
    fileURLToPath(new URL('../backend/src/salesforce/contracts/psa-records.ts', import.meta.url)),
    'utf8',
  );
  const lists = {};
  for (const [, name, body] of source.matchAll(/export const (\w+_FIELDS) = \[([\s\S]*?)\]/g)) {
    lists[name] = [...body.matchAll(/'([^']+)'/g)].map((m) => m[1]);
  }
  return lists;
}

test('discovery checks exactly the fields and parent reads the contracts query, so no contract field goes unverified', () => {
  const lists = contractFieldLists();
  assert.deepEqual(Object.keys(lists).sort(), Object.keys(CONTRACT_OBJECTS).sort());

  const relationshipTargets = new Set();
  for (const [constName, object] of Object.entries(CONTRACT_OBJECTS)) {
    const fields = lists[constName];
    const candidate = CANDIDATES[object];
    assert.deepEqual(candidate.contract, fields.filter((f) => !f.includes('.')), object);

    const dotted = fields.filter((f) => f.includes('.'));
    assert.deepEqual(
      candidate.relationships.map((r) => `${r.relationshipName}.Name`),
      dotted,
      `${object} relationships`,
    );
    for (const r of candidate.relationships) {
      assert.ok(candidate.contract.includes(r.field), `${object} reads ${r.field}`);
      assert.ok(CANDIDATES[r.target]?.contract.includes('Name'), `${r.target} Name is checked`);
      relationshipTargets.add(r.target);
    }
  }
  // Objects outside the contracts are checked only as parents or as unconfirmed.
  for (const [object, candidate] of Object.entries(CANDIDATES)) {
    if (Object.values(CONTRACT_OBJECTS).includes(object) || candidate.contract.length === 0) continue;
    assert.ok(relationshipTargets.has(object), `${object} is only a parent`);
    assert.deepEqual(candidate.contract, ['Id', 'Name']);
  }
});

// --- Output stays metadata ----------------------------------------------------

test('default report lists only candidate fields, without labels, picklist values, help text or other custom field names', async () => {
  const { fetchImpl } = fakeSalesforce({ describes: { pse__Assignment__c: ASSIGNMENT_FIELDS } });
  const report = await buildReport({ ...TOKEN_LOGIN, fetchImpl, candidates: assignmentOnly });

  assert.equal(report.apiVersion, 'v62.0');
  const [assignment] = report.objects;
  assert.equal(assignment.fieldCount, ASSIGNMENT_FIELDS.length);
  const status = assignment.fields.find((f) => f.name === 'pse__Status__c');
  assert.deepEqual([status.type, status.picklistValueCount, 'label' in status], ['picklist', 1, false]);
  assert.deepEqual(
    assignment.unconfirmedFields,
    [{ name: 'pse__Absent__c', found: false }],
  );
  assert.deepEqual(assignment.relationships, [
    { relationshipName: 'pse__Project__r', found: true, relationshipNameMatches: true, referencesTarget: true },
  ]);
  assert.ok(!JSON.stringify(report).includes(LEAK));
});

test('--local-only-full adds labels and every field name, and warns that the output must stay local', async () => {
  const { fetchImpl } = fakeSalesforce({ describes: { pse__Assignment__c: ASSIGNMENT_FIELDS } });
  const out = [];
  const err = [];
  const report = await buildReport({ ...TOKEN_LOGIN, fetchImpl, candidates: assignmentOnly, full: true });
  assert.ok(report.objects[0].fields.some((f) => f.name === `Client_${LEAK}__c` && f.label));

  await main({
    argv: ['--local-only-full'],
    env: { SF_INSTANCE_URL: TOKEN_LOGIN.instanceUrl, SF_ACCESS_TOKEN: TOKEN },
    fetchImpl,
    stdout: (s) => out.push(s),
    stderr: (s) => err.push(s),
  });
  assert.match(err.join(''), /keep the output local/);
});

// --- Requests ------------------------------------------------------------------

test('with a token, every fetch request is a GET under /services/data/ that refuses redirects', async () => {
  const { fetchImpl, calls } = fakeSalesforce({
    describes: { Contact: CONTACT_FIELDS },
    counts: { 'SELECT COUNT() FROM Contact WHERE pse__Is_Resource__c = true': 40 },
  });
  await buildReport({ ...TOKEN_LOGIN, fetchImpl, candidates: contactOnly, nullRates: true });

  assert.ok(calls.length > 2);
  for (const call of calls) {
    assert.equal(call.method, 'GET');
    assert.equal(call.redirect, 'error');
    assert.ok(new URL(call.url).pathname.startsWith('/services/data/'));
  }
});

test('an instance URL that is not a bare HTTPS Salesforce origin is refused before any request', async () => {
  for (const bad of [
    'http://example.my.salesforce.com',
    'https://example.my.salesforce.com.evil.test',
    'https://user:pw@example.my.salesforce.com',
    'https://example.my.salesforce.com/services',
    'not a url',
  ]) {
    const { fetchImpl, calls } = fakeSalesforce();
    await assert.rejects(buildReport({ ...TOKEN_LOGIN, instanceUrl: bad, fetchImpl }), (e) => !e.message.includes('evil'));
    assert.equal(calls.length, 0, bad);
  }
  assert.equal(validateInstanceUrl('https://Org--Sbx.sandbox.my.salesforce.com/'), 'https://org--sbx.sandbox.my.salesforce.com');
});

// --- Empty values ------------------------------------------------------------

test('employee empty rates count nulls over resource Contacts only and say the scope is unverified', async () => {
  const { fetchImpl, calls } = fakeSalesforce({
    describes: { Contact: CONTACT_FIELDS },
    counts: {
      'SELECT COUNT() FROM Contact WHERE pse__Is_Resource__c = true': 40,
      'SELECT COUNT() FROM Contact WHERE pse__Is_Resource__c = true AND Id = null': 0,
      'SELECT COUNT() FROM Contact WHERE pse__Is_Resource__c = true AND Email = null': 10,
    },
  });
  const [contact] = (await buildReport({ ...TOKEN_LOGIN, fetchImpl, candidates: contactOnly, nullRates: true })).objects;

  assert.deepEqual(contact.emptyValues, {
    scope: { where: 'pse__Is_Resource__c = true', verifiedAsPilotDefinition: false },
    recordCount: 40,
    rates: [
      { name: 'Id', nullPercent: 0 },
      { name: 'Email', nullPercent: 25 },
    ],
  });
  const queries = calls.map((c) => new URL(c.url).searchParams.get('q')).filter(Boolean);
  assert.equal(queries.length, 3);
  for (const q of queries) assert.match(q, /^SELECT COUNT\(\) FROM Contact WHERE pse__Is_Resource__c = true/);
});

test('without the documented resource field, Contact rates are skipped rather than counted over every Contact', async () => {
  const { fetchImpl, calls } = fakeSalesforce({ describes: { Contact: CONTACT_FIELDS.filter((f) => f.type !== 'boolean') } });
  const [contact] = (await buildReport({ ...TOKEN_LOGIN, fetchImpl, candidates: contactOnly, nullRates: true })).objects;

  assert.equal(contact.emptyValues.scope, null);
  assert.match(contact.emptyValues.skipped, /pse__Is_Resource__c/);
  assert.ok(!calls.some((c) => new URL(c.url).searchParams.has('q')));
});

test('below the threshold neither the count nor any rate is reported, and no per-field query is sent', async () => {
  const { fetchImpl, calls } = fakeSalesforce({
    describes: { pse__Assignment__c: ASSIGNMENT_FIELDS },
    counts: { 'SELECT COUNT() FROM pse__Assignment__c': MIN_RECORDS_FOR_RATES - 1 },
  });
  const [assignment] = (await buildReport({ ...TOKEN_LOGIN, fetchImpl, candidates: assignmentOnly, nullRates: true })).objects;

  assert.equal(assignment.emptyValues.recordCount, null);
  assert.equal(assignment.emptyValues.rates, undefined);
  assert.ok(!JSON.stringify(assignment).includes(`"recordCount":${MIN_RECORDS_FOR_RATES - 1}`));
  assert.equal(calls.filter((c) => new URL(c.url).searchParams.has('q')).length, 1);
});

test('checkboxes and unfilterable fields get no empty rate; a failed count keeps only its errorCode', async () => {
  const { fetchImpl } = fakeSalesforce({
    describes: { pse__Assignment__c: ASSIGNMENT_FIELDS },
    counts: {
      'SELECT COUNT() FROM pse__Assignment__c': 40,
      'SELECT COUNT() FROM pse__Assignment__c WHERE Id = null': 0,
      'SELECT COUNT() FROM pse__Assignment__c WHERE pse__Status__c = null': new Error(),
      'SELECT COUNT() FROM pse__Assignment__c WHERE pse__Project__c = null': 4,
    },
  });
  const [assignment] = (await buildReport({ ...TOKEN_LOGIN, fetchImpl, candidates: assignmentOnly, nullRates: true })).objects;

  assert.deepEqual(assignment.emptyValues.rates, [
    { name: 'Id', nullPercent: 0 },
    { name: 'pse__Status__c', error: { status: 400, errorCode: 'INVALID_FIELD' } },
    { name: 'pse__Project__c', nullPercent: 10 },
  ]);
  assert.ok(!JSON.stringify(assignment).includes(LEAK));
});

test('a missing object reports only its status and errorCode', async () => {
  const { fetchImpl } = fakeSalesforce();
  const [resource] = (await buildReport({ ...TOKEN_LOGIN, fetchImpl, candidates: { pse__Resource__c: { contract: ['Name'], relationships: [], unconfirmed: [] } } })).objects;
  assert.deepEqual(resource, { object: 'pse__Resource__c', found: false, error: { status: 404, errorCode: 'NOT_FOUND' } });
});

test('an errorCode that is not an enumerated constant is dropped', () => {
  assert.deepEqual(summariseError(400, [{ errorCode: `bad ${LEAK}` }]), { status: 400, errorCode: null });
  assert.deepEqual(summariseError(500, '<html>'), { status: 500, errorCode: null });
});

// --- Failures print fixed text -------------------------------------------------

test('a CLI login failure names neither the alias nor anything the CLI printed', () => {
  const run = () => ({ status: 1, stdout: `{"accessToken":"${TOKEN}"}` });
  assert.throws(
    () => resolveCredentials({ SF_TARGET_ORG: `${LEAK}-alias` }, run),
    (err) => !err.message.includes(LEAK),
  );
});

test('main prints fixed text for network errors and unexpected exceptions, never their messages', async () => {
  const cases = [
    { env: { SF_INSTANCE_URL: TOKEN_LOGIN.instanceUrl, SF_ACCESS_TOKEN: TOKEN }, fetchImpl: async () => { throw new Error(`${LEAK} ${TOKEN}`); } },
    { env: { SF_TARGET_ORG: `${LEAK}-alias` }, run: () => { throw new Error(`${LEAK} from the CLI`); } },
  ];
  for (const c of cases) {
    const out = [];
    const err = [];
    const code = await main({ argv: ['--null-rates'], ...c, stdout: (s) => out.push(s), stderr: (s) => err.push(s) });
    assert.equal(code, 1);
    assert.equal(out.join(''), '');
    assert.ok(!err.join('').includes(LEAK), err.join(''));
  }
});

test('the real CLI refuses a non-HTTPS instance without sending or echoing the token or URL', () => {
  const script = fileURLToPath(new URL('./salesforce-metadata.mjs', import.meta.url));
  const r = spawnSync(process.execPath, [script], {
    encoding: 'utf8',
    env: { PATH: process.env.PATH, SF_INSTANCE_URL: `http://${LEAK.toLowerCase()}.my.salesforce.com`, SF_ACCESS_TOKEN: TOKEN },
  });
  assert.equal(r.status, 1);
  assert.equal(r.stdout, '');
  assert.match(r.stderr, /must use https/);
  assert.ok(!r.stderr.toLowerCase().includes(LEAK.toLowerCase()));
});

// A refused login or permission must stop the run. Reported per object, it would
// read as "object not found" and the run would still exit 0.
async function runMain(options) {
  const out = [];
  const err = [];
  const code = await main({ argv: ['--null-rates'], ...options, stdout: (s) => out.push(s), stderr: (s) => err.push(s) });
  return { code, stdout: out.join(''), stderr: err.join('') };
}

function refusingFetch({ refuse, status, errorCode }) {
  return async (url) => {
    const requestUrl = new URL(url);
    const respond = (code, body) => ({ ok: code < 400, status: code, json: async () => body });
    if (requestUrl.pathname === '/services/data/') return respond(200, [{ version: '62.0' }]);
    const isCount = requestUrl.searchParams.has('q');
    if ((refuse === 'describe' && !isCount) || (refuse === 'count' && isCount)) {
      return respond(status, [{ errorCode, message: `${LEAK} ${TOKEN}` }]);
    }
    if (isCount) return respond(200, { totalSize: 40, done: true, records: [] });
    return respond(200, { name: 'Contact', queryable: true, fields: CONTACT_FIELDS });
  };
}

test('a refused login or permission fails the run with fixed text instead of reporting objects as not found', async () => {
  for (const refusal of [
    { refuse: 'describe', status: 401, errorCode: 'INVALID_SESSION_ID' },
    { refuse: 'describe', status: 403, errorCode: 'INSUFFICIENT_ACCESS' },
    { refuse: 'count', status: 401, errorCode: 'INVALID_SESSION_ID' },
  ]) {
    const result = await runMain({
      env: { SF_INSTANCE_URL: TOKEN_LOGIN.instanceUrl, SF_ACCESS_TOKEN: TOKEN },
      fetchImpl: refusingFetch(refusal),
    });
    assert.equal(result.code, 1, JSON.stringify(refusal));
    assert.equal(result.stdout, '');
    assert.match(result.stderr, new RegExp(`HTTP ${refusal.status}, ${refusal.errorCode}`));
    assert.ok(!result.stderr.includes(LEAK));
  }
});

test('a refused login through the Salesforce CLI fails the run the same way', async () => {
  const run = (cmd, args) => {
    if (args[0] === 'org') {
      return { status: 0, stdout: JSON.stringify({ result: { instanceUrl: TOKEN_LOGIN.instanceUrl, connectedStatus: 'Connected' } }) };
    }
    if (args[4] === '/services/data/') return { status: 0, stdout: 'HTTP/1.1 200\n[{ "version": "62.0" }]' };
    return { status: 1, stdout: `HTTP/1.1 401\n[{"errorCode":"INVALID_SESSION_ID","message":"${LEAK}"}]` };
  };
  const result = await runMain({ env: { SF_TARGET_ORG: `${LEAK}-alias` }, run });

  assert.equal(result.code, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /HTTP 401, INVALID_SESSION_ID/);
  assert.ok(!result.stderr.includes(LEAK));
});

// --- Salesforce CLI transport ------------------------------------------------------

test('the CLI route sends every request as GET through sf api request rest and never handles a token', async () => {
  const runs = [];
  const run = (cmd, args) => {
    runs.push([cmd, ...args]);
    if (args[0] === 'org') {
      return { status: 0, stdout: JSON.stringify({ result: { instanceUrl: TOKEN_LOGIN.instanceUrl, connectedStatus: 'Connected', accessToken: '[REDACTED]' } }) };
    }
    const path = args[3];
    if (path === '/services/data/') return { status: 0, stdout: 'HTTP/1.1 200\ndate: x\n[\n  { "version": "68.0" }\n]' };
    if (path.includes('/describe')) {
      return { status: 0, stdout: `HTTP/1.1 200\ncontent-type: application/json\n${JSON.stringify({ name: 'Contact', queryable: true, fields: CONTACT_FIELDS })}` };
    }
    return { status: 1, stdout: `HTTP/1.1 400\n[{"errorCode":"MALFORMED_QUERY","message":"${LEAK}"}]` };
  };
  const out = [];
  const err = [];
  const code = await main({ env: { SF_TARGET_ORG: 'alias' }, run, stdout: (x) => out.push(x), stderr: (x) => err.push(x) });

  assert.equal(code, 0, err.join(''));
  const requests = runs.filter((r) => r[1] === 'api');
  assert.ok(requests.length > 1);
  for (const r of requests) {
    assert.deepEqual(r.slice(0, 4), ['sf', 'api', 'request', 'rest']);
    assert.ok(r[4].startsWith('/services/data/'));
    assert.deepEqual(r.slice(5), ['--target-org', 'alias', '--method', 'GET', '--include']);
  }
  const report = JSON.parse(out.join(''));
  assert.equal(report.apiVersion, 'v68.0');
  assert.ok(report.objects.find((o) => o.object === 'Contact').found);
  assert.ok(!out.join('').includes(LEAK) && !out.join('').includes('REDACTED'));
});

test('the CLI transport refuses any method but GET', async () => {
  const run = () => assert.fail('must not run');
  await assert.rejects(cliFetch('alias', run)('https://example.my.salesforce.com/services/data/', { method: 'POST' }));
});

test('a CLI response without an HTTP status fails with fixed text', async () => {
  const run = () => ({ status: 1, stdout: `${LEAK} ${TOKEN}` });
  await assert.rejects(cliFetch('alias', run)('https://example.my.salesforce.com/services/data/', { method: 'GET' }), (e) => !e.message.includes(LEAK));
});
