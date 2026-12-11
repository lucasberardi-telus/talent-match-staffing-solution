import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ASSIGNMENT_FIELDS,
  PROJECT_FIELDS,
  RESOURCE_CONTACT_FIELDS,
  RESOURCE_REQUEST_FIELDS,
  SKILL_RATING_FIELDS,
} from '../src/salesforce/contracts/psa-records';
import type {
  PsaAssignment,
  PsaProjection,
  PsaResourceContact,
  PsaSkillRating,
} from '../src/salesforce/contracts/psa-records';
import type {
  SalesforceApiErrorResponse,
  SoqlQueryResponse,
} from '../src/salesforce/contracts/soql-response';

// The fixtures let sync development and tests run without live Salesforce access
// or real employee records, which must stay out of the repository and AI tools.
// These checks keep them faithful to the response format in Salesforce's
// documentation and to the contracts' field lists, and keep them visibly synthetic.

type JsonRecord = Record<string, unknown> & {
  attributes: { type: string; url: string };
};

const fixtureDir = join(__dirname, 'fixtures', 'salesforce');
const load = <T>(name: string): T =>
  JSON.parse(readFileSync(join(fixtureDir, name), 'utf8')) as T;

// `pse__Project__r.Name` arrives as a `pse__Project__r` key holding the parent.
const topLevelKeys = (fields: readonly string[]) => [
  'attributes',
  ...new Set(fields.map((f) => f.split('.')[0])),
];

// Each full-query fixture, the object it holds and the field list it was selected with.
const queries: [string, string, readonly string[]][] = [
  ['resource-contacts.page-1.json', 'Contact', RESOURCE_CONTACT_FIELDS],
  ['resource-contacts.page-2.json', 'Contact', RESOURCE_CONTACT_FIELDS],
  [
    'resource-requests.json',
    'pse__Resource_Request__c',
    RESOURCE_REQUEST_FIELDS,
  ],
  ['assignments.json', 'pse__Assignment__c', ASSIGNMENT_FIELDS],
  ['projects.json', 'pse__Proj__c', PROJECT_FIELDS],
  [
    'skill-ratings.json',
    'pse__Skill_Certification_Rating__c',
    SKILL_RATING_FIELDS,
  ],
];

describe.each(queries)('%s', (file, object, fields) => {
  const response = load<SoqlQueryResponse<JsonRecord>>(file);

  it('has every selected field on every record, because Salesforce sends empty fields as null rather than omitting them', () => {
    for (const record of response.records) {
      expect(Object.keys(record).sort()).toEqual(topLevelKeys(fields).sort());
    }
  });

  it('labels each record with its object, as the query response does', () => {
    for (const record of response.records) {
      expect(record.attributes.type).toBe(object);
      expect(record.attributes.url).toBe(
        `/services/data/v68.0/sobjects/${object}/${String(record.Id)}`,
      );
    }
  });

  it('uses only synthetic 18-character IDs, so no fixture can be mistaken for a real record', () => {
    const ids = JSON.stringify(response).match(/"[a-zA-Z0-9]{18}"/g) ?? [];
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) expect(id).toMatch(/^"[a-zA-Z0-9]{3}SYN\d{12}"$/);
  });

  it('never has a null checkbox, because SOQL returns false for unchecked boxes', () => {
    for (const record of response.records) {
      for (const [key, value] of Object.entries(record)) {
        // The contracts' checkboxes are the `pse__Is_...__c` and `..._Held__c` fields.
        if (/_Held__c$|_Is_[A-Za-z_]+__c$/.test(key)) {
          expect(typeof value).toBe('boolean');
        }
      }
    }
  });
});

describe('pagination', () => {
  const first = load<SoqlQueryResponse<JsonRecord>>(
    'resource-contacts.page-1.json',
  );
  const last = load<SoqlQueryResponse<JsonRecord>>(
    'resource-contacts.page-2.json',
  );

  it('points an unfinished page at the next batch and counts the whole result in totalSize', () => {
    expect(first.done).toBe(false);
    expect(first.nextRecordsUrl).toMatch(/^\/services\/data\/v68\.0\/query\//);
    expect(last.done).toBe(true);
    expect(last.nextRecordsUrl).toBeUndefined();
    expect(first.totalSize).toBe(first.records.length + last.records.length);
  });
});

describe('results without records', () => {
  it.each(['empty-result.json', 'count-result.json'])(
    '%s is done with an empty records array',
    (file) => {
      const response = load<SoqlQueryResponse<never>>(file);
      expect(response.done).toBe(true);
      expect(response.records).toEqual([]);
    },
  );
});

describe.each(['error-invalid-field.json', 'error-invalid-session.json'])(
  '%s',
  (file) => {
    it('is an array of message and errorCode, the documented error body', () => {
      const errors = load<SalesforceApiErrorResponse>(file);
      expect(errors.length).toBeGreaterThan(0);
      for (const error of errors) {
        expect(error.errorCode).toMatch(/^[A-Z_]+$/);
        expect(typeof error.message).toBe('string');
      }
    });
  },
);

describe('cases the sync must handle', () => {
  const contacts = [
    ...load<SoqlQueryResponse<PsaResourceContact>>(
      'resource-contacts.page-1.json',
    ).records,
    ...load<SoqlQueryResponse<PsaResourceContact>>(
      'resource-contacts.page-2.json',
    ).records,
  ];
  const ratings =
    load<SoqlQueryResponse<PsaSkillRating>>('skill-ratings.json').records;
  const assignments =
    load<SoqlQueryResponse<PsaAssignment>>('assignments.json').records;
  const activeResources = contacts.filter(
    (c) => c.pse__Is_Resource__c && c.pse__Is_Resource_Active__c,
  );

  it('includes an active employee with no skill rating rows at all, which must read as missing evidence, not as having no skills', () => {
    const rated = new Set(ratings.map((r) => r.pse__Resource__c));
    const unrated = activeResources.filter((c) => !rated.has(c.Id));
    expect(unrated.map((c) => c.Name)).toEqual(['Synthetic Employee Echo']);
    expect(assignments.some((a) => a.pse__Resource__c === unrated[0].Id)).toBe(
      false,
    );
  });

  it('includes an employee on two scheduled assignments at once, one of them part-time', () => {
    const scheduled = assignments.filter(
      (a) => a.pse__Status__c === 'Scheduled',
    );
    const overlapping = scheduled.filter(
      (a) =>
        scheduled.filter((b) => b.pse__Resource__c === a.pse__Resource__c)
          .length > 1,
    );
    expect(overlapping.length).toBeGreaterThan(1);
    const [first, second] = overlapping;
    // ISO dates compare correctly as strings.
    expect(first.pse__Start_Date__c! < second.pse__End_Date__c!).toBe(true);
    expect(second.pse__Start_Date__c! < first.pse__End_Date__c!).toBe(true);
    expect(
      overlapping.some(
        (a) =>
          a.pse__Percent_Allocated__c !== null &&
          a.pse__Percent_Allocated__c > 0 &&
          a.pse__Percent_Allocated__c < 100,
      ),
    ).toBe(true);
  });

  it('includes an employee whose email is selected but empty, so it arrives as null', () => {
    const bravo = contacts.find((c) => c.Name === 'Synthetic Employee Bravo');
    expect(bravo).toHaveProperty('Email', null);
  });
});

describe('partial projection', () => {
  type ContactProjection = PsaProjection<
    PsaResourceContact,
    'Name' | 'pse__Is_Resource_Active__c'
  >;
  const response = load<SoqlQueryResponse<ContactProjection>>(
    'resource-contacts.projection.json',
  );

  it('leaves unselected fields absent rather than null, unlike a selected empty field', () => {
    for (const record of response.records) {
      expect(Object.keys(record).sort()).toEqual(
        ['Id', 'Name', 'attributes', 'pse__Is_Resource_Active__c'].sort(),
      );
      expect('Email' in record).toBe(false);
      // @ts-expect-error The projection type has no Email, so code cannot read it as null.
      expect(record.Email).toBeUndefined();
    }
  });
});
