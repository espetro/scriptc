import { PgBasePreparedQuery } from "../session.js";
import { entityKind } from "../../entity.js";
import { Query, SQL, SQLWrapper } from "../../sql/sql.js";
import { PreparedQuery } from "../../session.js";
import { QueryRuntimeHKT, QueryRuntimeKind } from "../../query-builders/runtime.js";
//#region src/pg-core/query-builders/raw.d.ts
interface PgRaw<TResult, TRuntime extends QueryRuntimeHKT = QueryRuntimeHKT> extends SQLWrapper {}
declare class PgRaw<TResult, TRuntime extends QueryRuntimeHKT = QueryRuntimeHKT> implements SQLWrapper, PreparedQuery {
  protected prepared: PgBasePreparedQuery;
  protected sql: SQL;
  protected query: Query;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  readonly _: {
    readonly dialect: 'pg';
    readonly result: TResult;
  };
  constructor(prepared: PgBasePreparedQuery, sql: SQL, query: Query);
  getSQL(): SQL<unknown>;
  getQuery(): Query;
  /**
   * Runs the query and returns a Promise of the result, with values for any `sql.placeholder()` it contains.
   *
   * Eager: the query is sent as soon as `execute` is called, whether or not the Promise is awaited. The builder
   * itself is lazy: awaiting it runs it the same way, and passing it to a batch runs it there instead.
   */
  execute(placeholderValues?: Record<string, unknown>): QueryRuntimeKind<TRuntime, TResult>['execute'];
}
//#endregion
export { PgRaw };