import { PgRaw } from "../query-builders/raw.js";
import { PgAsyncRuntimeHKT } from "./session.js";
import { entityKind } from "../../entity.js";
import { SQLWrapper } from "../../sql/sql.js";
import { QueryPromise } from "../../query-promise.js";
import { RunnableQuery } from "../../runnable-query.js";
//#region src/pg-core/async/raw.d.ts
interface PgAsyncRaw<TResult> extends QueryPromise<TResult>, SQLWrapper {}
declare class PgAsyncRaw<TResult> extends PgRaw<TResult, PgAsyncRuntimeHKT> implements RunnableQuery<TResult, 'pg'> {
  static readonly [entityKind]: string;
  readonly _: {
    readonly dialect: 'pg';
    readonly result: TResult;
  };
}
//#endregion
export { PgAsyncRaw };