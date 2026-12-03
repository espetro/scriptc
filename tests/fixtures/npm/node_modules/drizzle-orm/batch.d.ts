import { DrizzleQueryError } from "./errors.js";
import { Dialect } from "./column-builder.js";
import { RunnableQuery } from "./runnable-query.js";
//#region src/batch.d.ts
type BatchItem<TDialect extends Dialect = Dialect> = RunnableQuery<any, TDialect>;
type BatchResponse<T extends BatchItem[] | readonly BatchItem[]> = { [K in keyof T]: T[K]['_']['result']; };
interface QueryRejectedResult {
  status: 'rejected';
  reason: DrizzleQueryError;
}
type SettledQueryResult<T> = PromiseFulfilledResult<T> | QueryRejectedResult;
type SettledBatchResponse<T extends BatchItem[] | readonly BatchItem[]> = { [K in keyof T]: SettledQueryResult<T[K]['_']['result']>; };
//#endregion
export { BatchItem, BatchResponse, QueryRejectedResult, SettledBatchResponse, SettledQueryResult };