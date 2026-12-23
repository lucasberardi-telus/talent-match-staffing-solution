// The envelope of every Salesforce REST API response the sync will read: paging,
// record attributes and error bodies, whatever the object. These shapes follow
// Salesforce's public REST API documentation, not observed responses; see
// docs/references/salesforce-psa.md. The records inside are typed in psa-records.ts.

/**
 * A Salesforce record ID. REST responses use the 18-character form, which stays
 * unique even when compared without regard to case.
 */
export type SalesforceId = string;

/** A Salesforce `date` value, `YYYY-MM-DD`, with no time zone. */
export type SalesforceDate = string;

/** A Salesforce `datetime` value in UTC, for example `2026-03-02T14:05:00.000+0000`. */
export type SalesforceDateTime = string;

/** Every record in a query response carries its object name and REST URL. */
export interface SalesforceRecordAttributes<TObject extends string> {
  type: TObject;
  url: string;
}

/** The fields every queried record has, whatever its object. */
export interface SalesforceRecord<TObject extends string> {
  attributes: SalesforceRecordAttributes<TObject>;
  Id: SalesforceId;
}

/**
 * Response of `GET /services/data/vXX.X/query?q=<SOQL>` and of a follow-up
 * `GET <nextRecordsUrl>`. When `done` is false, `nextRecordsUrl` points at the
 * next batch; `totalSize` counts the whole result, not this batch.
 */
export interface SoqlQueryResponse<TRecord> {
  totalSize: number;
  done: boolean;
  nextRecordsUrl?: string;
  records: TRecord[];
}

/** One entry of the array Salesforce returns with a 4xx or 5xx status. */
export interface SalesforceApiError {
  message: string;
  errorCode: string;
  fields?: string[];
}

export type SalesforceApiErrorResponse = SalesforceApiError[];
