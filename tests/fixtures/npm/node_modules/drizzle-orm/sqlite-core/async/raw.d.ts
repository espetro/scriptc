import { entityKind } from "../../entity.js";
import { SQLWrapper } from "../../sql/sql.js";
import { QueryPromise } from "../../query-promise.js";
import { SQLiteRaw } from "../query-builders/raw.js";
import { RunnableQuery } from "../../runnable-query.js";
//#region src/sqlite-core/async/raw.d.ts
interface SQLiteAsyncRaw<TResult> extends SQLiteRaw<TResult>, QueryPromise<TResult>, SQLWrapper {}
declare class SQLiteAsyncRaw<TResult> extends SQLiteRaw<TResult> implements RunnableQuery<TResult, 'sqlite'>, SQLWrapper {
  static readonly [entityKind]: string;
  execute(placeholderValues?: Record<string, unknown>): Promise<TResult>;
}
type DBResult<TKind extends 'sync' | 'async', TResult> = TKind extends 'async' ? SQLiteAsyncRaw<TResult> : TResult;
//#endregion
export { DBResult, SQLiteAsyncRaw };