#!/usr/bin/env node
// Checks the Salesforce objects and fields the app expects against a real org,
// without anyone (person or AI tool) seeing a record. It sends only GET requests:
// describe calls for field metadata and `SELECT COUNT()` queries for how often
// fields are empty.
//
// By default the output is safe to share for review. It holds the API names,
// types, nillability and lookup targets of the candidate fields below, how many
// picklist values each has (never the values), how many other fields each object
// has, and record counts of at least MIN_RECORDS_FOR_RATES. A failure prints a
// fixed message with at most an HTTP status and a Salesforce errorCode, never a
// response body, URL, CLI alias or credential, because those can quote data.
//
// Usage. Credentials come from the environment, never from arguments.
//   With an access token:
//     SF_INSTANCE_URL=https://<my-domain>.my.salesforce.com SF_ACCESS_TOKEN=... \
//       node scripts/salesforce-metadata.mjs [--null-rates] [--local-only-full]
//   With a Salesforce CLI login (`sf org login web`):
//     SF_TARGET_ORG=<alias> node scripts/salesforce-metadata.mjs [--null-rates]
//   The CLI keeps its token to itself, so on that route each GET is sent through
//   `sf api request rest` with the CLI's stored login.
//
//   --null-rates       adds record counts and the share of empty values per field.
//   --local-only-full  adds every field's API name and label. Labels and custom
//                      field names can name a client, so keep that output local.
//
// Exits 0 when the report was produced, 1 otherwise.
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// What the discovery checks. `contract` lists exactly the top-level fields of the
// contracts in backend/src/salesforce/contracts/psa-records.ts, and `relationships`
// their dotted parent reads; scripts/salesforce-metadata.test.mjs keeps them equal.
// `unconfirmed` holds names from the spike or PSA docs that the contracts leave out.
// docs/references/salesforce-psa.md records what the sandbox showed for each.
export const CANDIDATES = {
  Contact: {
    contract: [
      'Id',
      'Name',
      'Email',
      'Title',
      'ReportsToId',
      'pse__Is_Resource__c',
      'pse__Is_Resource_Active__c',
      'pse__Resource_Role__c',
      'pse__Region__c',
      'pse__Practice__c',
      'pse__Group__c',
    ],
    relationships: [],
    unconfirmed: ['Reports_To__c', 'Country__c', 'Contractor__c'],
    // Empty rates are measured over resources only: most Contacts in an org are
    // not employees. PSA docs define the field; whether it matches the pilot's
    // employees is unverified, and the report says so.
    rateScope: { field: 'pse__Is_Resource__c', where: 'pse__Is_Resource__c = true' },
  },
  pse__Resource_Request__c: {
    contract: [
      'Id',
      'Name',
      'pse__Status__c',
      'pse__Start_Date__c',
      'pse__End_Date__c',
      'pse__Resource_Role__c',
      'pse__SOW_Hours__c',
      'pse__Percent_Allocated__c',
      'pse__Region__c',
      'pse__Practice__c',
      'pse__Group__c',
      'pse__Project__c',
      'pse__Opportunity__c',
      'pse__Resource__c',
      'pse__Staffer_Resource__c',
      'pse__Resource_Held__c',
      'pse__Assignment__c',
    ],
    relationships: [{ field: 'pse__Project__c', relationshipName: 'pse__Project__r', target: 'pse__Proj__c' }],
    unconfirmed: ['pse__Notes__c'],
  },
  pse__Assignment__c: {
    contract: [
      'Id',
      'Name',
      'pse__Resource__c',
      'pse__Project__c',
      'pse__Status__c',
      'pse__Role__c',
      'pse__Start_Date__c',
      'pse__End_Date__c',
      'pse__Percent_Allocated__c',
      'pse__Resource_Request__c',
    ],
    relationships: [{ field: 'pse__Project__c', relationshipName: 'pse__Project__r', target: 'pse__Proj__c' }],
    unconfirmed: ['pse__Exclude_From_Time_Calculations__c', 'pse__Time_Excluded__c'],
  },
  pse__Proj__c: {
    contract: [
      'Id',
      'Name',
      'pse__Stage__c',
      'pse__Is_Active__c',
      'pse__Start_Date__c',
      'pse__End_Date__c',
      'pse__Opportunity__c',
      'pse__Region__c',
      'pse__Practice__c',
      'pse__Group__c',
    ],
    relationships: [],
    unconfirmed: [],
  },
  pse__Skill__c: {
    // Read only through the rating's relationship; its own fields are unreviewed.
    contract: ['Id', 'Name'],
    relationships: [],
    unconfirmed: [],
  },
  pse__Skill_Certification_Rating__c: {
    contract: [
      'Id',
      'pse__Resource__c',
      'pse__Skill_Certification__c',
      'pse__Rating__c',
      'pse__Numerical_Rating__c',
      'pse__Approval_Status__c',
      'pse__Years_Experience__c',
      'pse__Expiration_Date__c',
    ],
    relationships: [
      { field: 'pse__Skill_Certification__c', relationshipName: 'pse__Skill_Certification__r', target: 'pse__Skill__c' },
    ],
    unconfirmed: ['Skill_or_Certification_Name__c', 'Reviewed_by_Manager__c', 'Date_Last_Reviewed__c'],
  },
  pse__Resource_Skill_Request__c: {
    contract: [],
    relationships: [],
    unconfirmed: ['pse__Resource_Request__c', 'pse__Skill_Certification__c', 'pse__Minimum_Rating__c'],
  },
};

// Below this many records, neither the count nor any empty rate is reported, and
// no per-field query is sent: figures about a handful of records could describe
// identifiable people.
export const MIN_RECORDS_FOR_RATES = 10;

// Object and field names are interpolated into URLs and SOQL, so only plain
// Salesforce API names are accepted.
const SALESFORCE_API_NAME = /^[A-Za-z][A-Za-z0-9_]*$/;

/** An error whose message is fixed text, safe to print. */
export class SafeError extends Error {}

/** Reject anything but an HTTPS Salesforce host before a token is sent to it. */
export function validateInstanceUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new SafeError('the instance URL is not a valid URL');
  }
  const isBareOrigin =
    !url.username && !url.password && !url.search && !url.hash && (url.pathname === '/' || url.pathname === '');

  if (url.protocol !== 'https:') throw new SafeError('the instance URL must use https');
  if (!isBareOrigin) throw new SafeError('the instance URL must be a bare origin');
  if (!url.hostname.toLowerCase().endsWith('.salesforce.com')) {
    throw new SafeError('the instance URL must be a *.salesforce.com host');
  }
  return url.origin;
}

/**
 * Keep only the metadata the reference needs from a describe response: the
 * candidate fields, or every field with its label when `full` is set.
 */
export function reduceDescribe(describe, candidateFieldNames, { full = false } = {}) {
  const allFields = describe.fields ?? [];
  const reportedFields = full ? allFields : allFields.filter((field) => candidateFieldNames.includes(field.name));
  return {
    object: describe.name,
    custom: Boolean(describe.custom),
    queryable: Boolean(describe.queryable),
    fieldCount: allFields.length,
    fields: reportedFields.map((field) => ({
      name: field.name,
      ...(full ? { label: field.label } : {}),
      type: field.type,
      nillable: Boolean(field.nillable),
      custom: Boolean(field.custom),
      calculated: Boolean(field.calculated),
      filterable: Boolean(field.filterable),
      referenceTo: field.referenceTo ?? [],
      relationshipName: field.relationshipName ?? null,
      picklistValueCount: Array.isArray(field.picklistValues) ? field.picklistValues.length : 0,
    })),
  };
}

/** Reduce a failed response to its status and Salesforce errorCode only. */
export function summariseError(status, body) {
  const code = Array.isArray(body) && typeof body[0]?.errorCode === 'string' ? body[0].errorCode : null;
  // errorCode is an enumerated constant such as INVALID_FIELD; anything else is dropped.
  return { status, errorCode: code && /^[A-Z_]+$/.test(code) ? code : null };
}

/**
 * Returns `get(path)`, which sends one GET under /services/data/ and resolves to
 * `{ ok: true, body }` or `{ ok: false, error }` with the error already reduced.
 * It throws instead when Salesforce refuses the login or permission (401 or 403).
 */
function createSalesforceGet({ instanceUrl, accessToken, fetchImpl }) {
  const origin = validateInstanceUrl(instanceUrl);
  const headers = { Accept: 'application/json' };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  return async function get(path) {
    if (!path.startsWith('/services/data/')) throw new SafeError('refusing a path outside /services/data/');
    let response;
    try {
      response = await fetchImpl(new URL(path, origin), {
        method: 'GET',
        // A redirect could carry the token to another host; fail instead.
        redirect: 'error',
        headers,
      });
    } catch {
      throw new SafeError('a request to Salesforce failed before a response (network error or redirect)');
    }
    let body = null;
    try {
      body = await response.json();
    } catch {
      body = null;
    }
    if (response.ok) return { ok: true, body };

    const error = summariseError(response.status, body);
    // A refused login or permission affects every request. Reported per object it
    // would read as "object not found" in a run that still exits 0, so stop here.
    if (error.status === 401 || error.status === 403) {
      throw new SafeError(
        `Salesforce refused the login or permission (HTTP ${error.status}, ${error.errorCode ?? 'no errorCode'})`,
      );
    }
    return { ok: false, error };
  };
}

/** Counts the object's records that meet every given condition (falsy ones are ignored). */
async function countRecords(get, version, object, conditions) {
  const where = conditions.filter(Boolean).join(' AND ');
  const soql = `SELECT COUNT() FROM ${object}${where ? ` WHERE ${where}` : ''}`;
  const response = await get(`/services/data/${version}/query?q=${encodeURIComponent(soql)}`);
  if (response.ok && typeof response.body?.totalSize === 'number') {
    return { ok: true, count: response.body.totalSize };
  }
  return { ok: false, error: response.error ?? null };
}

/** Percentage rounded to one decimal place, for example 0.2 or 37.9. */
function percentage(part, whole) {
  return Math.round((part / whole) * 1000) / 10;
}

/**
 * How often each candidate field is null, within the object's rate scope if it
 * has one. Returns no figures when the scope field is missing or the object has
 * fewer than MIN_RECORDS_FOR_RATES records.
 */
async function measureEmptyValues(get, version, object, candidate, fieldsByName) {
  const scope = candidate.rateScope;
  if (scope) {
    const scopeField = fieldsByName.get(scope.field);
    if (!scopeField || !scopeField.filterable) {
      return { scope: null, skipped: `scope field ${scope.field} not found or not filterable` };
    }
  }
  const scopeReport = scope ? { where: scope.where, verifiedAsPilotDefinition: false } : { where: null };

  const total = await countRecords(get, version, object, [scope?.where]);
  if (!total.ok) return { scope: scopeReport, error: total.error };
  if (total.count < MIN_RECORDS_FOR_RATES) {
    return { scope: scopeReport, recordCount: null, suppressed: `fewer than ${MIN_RECORDS_FOR_RATES} records` };
  }

  const rates = [];
  for (const name of [...candidate.contract, ...candidate.unconfirmed]) {
    const field = fieldsByName.get(name);
    if (!field || !field.filterable || !SALESFORCE_API_NAME.test(name)) continue;
    // Checkboxes are never null, so "empty" does not apply to them.
    if (field.type === 'boolean') continue;

    const empty = await countRecords(get, version, object, [scope?.where, `${name} = null`]);
    rates.push(empty.ok ? { name, nullPercent: percentage(empty.count, total.count) } : { name, error: empty.error });
  }
  return { scope: scopeReport, recordCount: total.count, rates };
}

/** Describes one candidate object and reports which expected fields and parent reads exist. */
async function checkObject(get, version, object, candidate, { full, nullRates }) {
  if (!SALESFORCE_API_NAME.test(object)) throw new SafeError('invalid candidate object name');
  const describe = await get(`/services/data/${version}/sobjects/${object}/describe`);
  if (!describe.ok) return { object, found: false, error: describe.error };

  const candidateFieldNames = [
    ...candidate.contract,
    ...candidate.unconfirmed,
    ...candidate.relationships.map((relationship) => relationship.field),
    ...(candidate.rateScope ? [candidate.rateScope.field] : []),
  ];
  const reduced = reduceDescribe(describe.body, candidateFieldNames, { full });
  const fieldsByName = new Map((describe.body.fields ?? []).map((field) => [field.name, field]));
  const presenceOf = (name) => ({ name, found: fieldsByName.has(name) });

  const report = {
    ...reduced,
    found: true,
    contractFields: candidate.contract.map(presenceOf),
    unconfirmedFields: candidate.unconfirmed.map(presenceOf),
    relationships: candidate.relationships.map((relationship) => {
      const field = fieldsByName.get(relationship.field);
      return {
        relationshipName: relationship.relationshipName,
        found: Boolean(field),
        relationshipNameMatches: field?.relationshipName === relationship.relationshipName,
        referencesTarget: Array.isArray(field?.referenceTo) && field.referenceTo.includes(relationship.target),
      };
    }),
  };
  if (nullRates && reduced.queryable) {
    report.emptyValues = await measureEmptyValues(get, version, object, candidate, fieldsByName);
  }
  return report;
}

/**
 * Build the metadata report against the org's latest API version. `fetchImpl` is
 * injectable so tests never reach a network.
 * @returns {Promise<object>}
 */
export async function buildReport({
  instanceUrl,
  accessToken,
  fetchImpl = fetch,
  nullRates = false,
  full = false,
  candidates = CANDIDATES,
}) {
  const get = createSalesforceGet({ instanceUrl, accessToken, fetchImpl });
  const versions = await get('/services/data/');
  const latest = versions.ok && Array.isArray(versions.body) ? versions.body.at(-1)?.version : null;
  if (typeof latest !== 'string' || !/^\d+\.\d+$/.test(latest)) {
    throw new SafeError('could not list the API versions');
  }
  const version = `v${latest}`;

  const objects = [];
  for (const [object, candidate] of Object.entries(candidates)) {
    objects.push(await checkObject(get, version, object, candidate, { full, nullRates }));
  }
  return { apiVersion: version, objects };
}

/**
 * A fetch-like transport that sends each GET through the Salesforce CLI's stored
 * login. Only GET is accepted; the CLI output is parsed here and never printed.
 * The CLI owns the HTTP connection, so `init.redirect` has no effect here: the
 * CLI's own redirect handling applies and is not verified by this script.
 */
export function cliFetch(alias, run = spawnSync) {
  return async (url, init) => {
    if (init?.method !== 'GET') throw new SafeError('only GET requests are allowed');
    const { pathname, search } = new URL(url);
    const result = run(
      'sf',
      ['api', 'request', 'rest', `${pathname}${search}`, '--target-org', alias, '--method', 'GET', '--include'],
      { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    );

    // --include prints the status line and headers, then the body with no blank line.
    const lines = String(result.stdout ?? '').split(/\r?\n/);
    const status = Number((lines[0] ?? '').match(/^HTTP\/\S+ (\d{3})/)?.[1]);
    if (!status) throw new SafeError('the Salesforce CLI request failed without an HTTP status');
    const bodyStart = lines.findIndex((line) => /^[[{]/.test(line));
    const bodyText = bodyStart === -1 ? '' : lines.slice(bodyStart).join('\n');

    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => JSON.parse(bodyText),
    };
  };
}

/** How to reach the org: a token from the environment, or a Salesforce CLI login. */
export function resolveCredentials(env = process.env, run = spawnSync) {
  if (env.SF_INSTANCE_URL && env.SF_ACCESS_TOKEN) {
    return { instanceUrl: env.SF_INSTANCE_URL, accessToken: env.SF_ACCESS_TOKEN };
  }
  if (env.SF_TARGET_ORG) {
    const display = run('sf', ['org', 'display', '--target-org', env.SF_TARGET_ORG, '--json'], { encoding: 'utf8' });
    if (display.status === 0) {
      try {
        const { result } = JSON.parse(display.stdout);
        if (result?.instanceUrl && result?.connectedStatus === 'Connected') {
          return { instanceUrl: result.instanceUrl, fetchImpl: cliFetch(env.SF_TARGET_ORG, run) };
        }
      } catch {
        // Fall through to the fixed message: the CLI output may contain credentials.
      }
    }
    throw new SafeError('could not find a connected Salesforce CLI login for SF_TARGET_ORG');
  }
  throw new SafeError('set SF_INSTANCE_URL and SF_ACCESS_TOKEN, or SF_TARGET_ORG for a Salesforce CLI login');
}

/** Run the CLI. Every failure prints fixed text, so nothing from the org leaks. */
export async function main({
  argv = process.argv.slice(2),
  env = process.env,
  run = spawnSync,
  fetchImpl = fetch,
  stdout = (text) => process.stdout.write(text),
  stderr = (text) => process.stderr.write(text),
} = {}) {
  try {
    const full = argv.includes('--local-only-full');
    if (full) stderr('salesforce-metadata: --local-only-full prints labels and every field name; keep the output local\n');
    const report = await buildReport({
      // A Salesforce CLI login supplies its own fetchImpl, replacing this default.
      fetchImpl,
      ...resolveCredentials(env, run),
      full,
      nullRates: argv.includes('--null-rates'),
    });
    stdout(`${JSON.stringify(report, null, 2)}\n`);
    return 0;
  } catch (err) {
    stderr(`salesforce-metadata: ${err instanceof SafeError ? err.message : 'unexpected failure'}\n`);
    return 1;
  }
}

const isMain = () => {
  try {
    return Boolean(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};

if (isMain()) process.exitCode = await main();
