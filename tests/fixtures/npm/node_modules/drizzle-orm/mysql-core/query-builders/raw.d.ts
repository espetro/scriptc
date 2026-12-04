import { MySqlBasePreparedQuery, MySqlRuntimeHKT, MySqlRuntimeKind } from "../session.js";
import { entityKind } from "../../entity.js";
import { Query, SQL, SQLWrapper } from "../../sql/sql.js";
import { PreparedQuery } from "../../session.js";
//#region src/mysql-core/query-builders/raw.d.ts
interface MySqlRaw<TResult, TRuntime extends MySqlRuntimeHKT = MySqlRuntimeHKT> extends SQLWrapper {}
declare class MySqlRaw<TResult, TRuntime extends MySqlRuntimeHKT = MySqlRuntimeHKT> implements SQLWrapper, PreparedQuery {
  protected prepared: MySqlBasePreparedQuery;
  protected sql: SQL;
  protected query: Query;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  readonly _: {
    readonly dialect: 'mysql';
    readonly result: TResult;
  };
  constructor(prepared: MySqlBasePreparedQuery, sql: SQL, query: Query);
  getSQL(): SQL<unknown>;
  getQuery(): Query;
  /**
   * Runs the query and returns a Promise of the result, with values for any `sql.placeholder()` it contains.
   *
   * Eager: the query is sent as soon as `execute` is called, whether or not the Promise is awaited. The builder
   * itself is lazy: awaiting it runs it the same way.
   */
  execute(placeholderValues?: Record<string, unknown>): MySqlRuntimeKind<TRuntime, TResult>['execute'];
}
//#endregion
export { MySqlRaw };