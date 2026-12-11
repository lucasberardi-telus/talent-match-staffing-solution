// The records the sync expects to read from Salesforce PSA (Certinia's package,
// whose names start with `pse__`). Field names are kept exactly as Salesforce
// sends them, so a query result can be typed without renaming. Turning these into
// app concepts belongs to the sync, not to these types.
//
// Every field below exists in the full sandbox with the type and nullability
// shown, checked with the describe API (v68.0) on 2026-12-10 through a staff
// member's login. The future integration user's field access is not verified.
// docs/references/salesforce-psa.md holds the evidence.
//
// How to read the types:
// - A field selected in a query is always present in each record; `null` means
//   the value is empty. Checkboxes are never null.
// - `| null` follows the field's nillability in the sandbox schema, not how often
//   it is actually empty.
// - Each `*_FIELDS` list is the SELECT clause that produces its record type. A
//   dotted name such as `pse__Project__r.Name` reads a parent record and arrives
//   as a nested object (see `ParentName`).

import type {
  SalesforceDate,
  SalesforceId,
  SalesforceRecord,
  SalesforceRecordAttributes,
} from './soql-response';

/**
 * A record from a query that selects only some of a contract's fields, for
 * example after discovery shows the org lacks a field and the query drops it.
 * Fields left out of SELECT are absent from the record, not `null`.
 */
export type PsaProjection<
  TRecord extends SalesforceRecord<string>,
  TField extends keyof TRecord,
> = Pick<TRecord, 'attributes' | 'Id' | TField>;

/** A parent reached through a lookup; `null` when the lookup is empty. */
export type ParentName<TObject extends string> = {
  attributes: SalesforceRecordAttributes<TObject>;
  Name: string | null;
} | null;

/**
 * An employee. Certinia models a resource as a Contact with
 * `pse__Is_Resource__c` checked, not as an object of its own.
 */
export interface PsaResourceContact extends SalesforceRecord<'Contact'> {
  Name: string;
  Email: string | null;
  Title: string | null;
  ReportsToId: SalesforceId | null;
  pse__Is_Resource__c: boolean;
  pse__Is_Resource_Active__c: boolean;
  pse__Resource_Role__c: string | null;
  pse__Region__c: SalesforceId | null;
  pse__Practice__c: SalesforceId | null;
  pse__Group__c: SalesforceId | null;
}

export const RESOURCE_CONTACT_FIELDS = [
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
] as const satisfies readonly (keyof PsaResourceContact)[];

/** A Resource Request (RR). */
export interface PsaResourceRequest extends SalesforceRecord<'pse__Resource_Request__c'> {
  Name: string;
  /** Certinia documents Draft, Ready to Staff, Tentative, Hold, Assigned, Cancelled; the sandbox has 7 values. */
  pse__Status__c: string | null;
  pse__Start_Date__c: SalesforceDate;
  pse__End_Date__c: SalesforceDate | null;
  pse__Resource_Role__c: string | null;
  pse__SOW_Hours__c: number | null;
  pse__Percent_Allocated__c: number | null;
  pse__Region__c: SalesforceId | null;
  pse__Practice__c: SalesforceId | null;
  pse__Group__c: SalesforceId | null;
  pse__Project__c: SalesforceId | null;
  pse__Project__r: ParentName<'pse__Proj__c'>;
  pse__Opportunity__c: SalesforceId | null;
  /** Labelled "Suggested Resource" by Certinia; the field labelled "Resource" is `pse__Staffer_Resource__c`. */
  pse__Resource__c: SalesforceId | null;
  /** Labelled "Resource" by Certinia, despite its name. */
  pse__Staffer_Resource__c: SalesforceId | null;
  pse__Resource_Held__c: boolean;
  pse__Assignment__c: SalesforceId | null;
}

export const RESOURCE_REQUEST_FIELDS = [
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
  'pse__Project__r.Name',
  'pse__Opportunity__c',
  'pse__Resource__c',
  'pse__Staffer_Resource__c',
  'pse__Resource_Held__c',
  'pse__Assignment__c',
] as const;

/** An employee's assignment to a project. */
export interface PsaAssignment extends SalesforceRecord<'pse__Assignment__c'> {
  Name: string | null;
  pse__Resource__c: SalesforceId | null;
  pse__Project__c: SalesforceId | null;
  pse__Project__r: ParentName<'pse__Proj__c'>;
  /** Certinia documents Scheduled, Tentative, Closed; the sandbox has 3 values. */
  pse__Status__c: string | null;
  pse__Role__c: string | null;
  /** Formula read from the assignment's schedule. */
  pse__Start_Date__c: SalesforceDate | null;
  /** Formula read from the assignment's schedule. */
  pse__End_Date__c: SalesforceDate | null;
  pse__Percent_Allocated__c: number | null;
  pse__Resource_Request__c: SalesforceId | null;
}

export const ASSIGNMENT_FIELDS = [
  'Id',
  'Name',
  'pse__Resource__c',
  'pse__Project__c',
  'pse__Project__r.Name',
  'pse__Status__c',
  'pse__Role__c',
  'pse__Start_Date__c',
  'pse__End_Date__c',
  'pse__Percent_Allocated__c',
  'pse__Resource_Request__c',
] as const;

/** A project, including any placeholder project used to reserve employees. */
export interface PsaProject extends SalesforceRecord<'pse__Proj__c'> {
  Name: string | null;
  /** Certinia documents six stages (Planned to Missing Paperwork); the sandbox has 5 values. */
  pse__Stage__c: string | null;
  pse__Is_Active__c: boolean;
  pse__Start_Date__c: SalesforceDate | null;
  pse__End_Date__c: SalesforceDate | null;
  pse__Opportunity__c: SalesforceId | null;
  pse__Region__c: SalesforceId | null;
  pse__Practice__c: SalesforceId | null;
  pse__Group__c: SalesforceId | null;
}

export const PROJECT_FIELDS = [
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
] as const satisfies readonly (keyof PsaProject)[];

/**
 * An employee's rating for one skill or certification. Certinia documents a 1-5
 * picklist; the sandbox's `pse__Rating__c` has 3 values (not read), consistent
 * with the 1-3 scale in the project notes. Do not hard-code either until the
 * values are confirmed with Recruiting.
 */
export interface PsaSkillRating extends SalesforceRecord<'pse__Skill_Certification_Rating__c'> {
  pse__Resource__c: SalesforceId;
  pse__Skill_Certification__c: SalesforceId;
  pse__Skill_Certification__r: ParentName<'pse__Skill__c'>;
  pse__Rating__c: string | null;
  /** Formula parsed from the leading digits of `pse__Rating__c`. */
  pse__Numerical_Rating__c: number | null;
  pse__Approval_Status__c: string | null;
  pse__Years_Experience__c: number | null;
  pse__Expiration_Date__c: SalesforceDate | null;
}

export const SKILL_RATING_FIELDS = [
  'Id',
  'pse__Resource__c',
  'pse__Skill_Certification__c',
  'pse__Skill_Certification__r.Name',
  'pse__Rating__c',
  'pse__Numerical_Rating__c',
  'pse__Approval_Status__c',
  'pse__Years_Experience__c',
  'pse__Expiration_Date__c',
] as const;
