import { MySqlDialect } from "./dialect.js";
import { entityKind } from "../entity.js";
import { Query, SQL } from "../sql/sql.js";
import { PreparedQueryLogger } from "../runtime/core.js";
import { PreparedQuery } from "../session.js";
import { QueryRuntimeHKT } from "../query-builders/runtime.js";
//#region src/mysql-core/session.d.ts
interface MySqlQueryResultHKT {
  readonly $brand: 'MySqlQueryResultHKT';
  readonly row: unknown;
  readonly type: unknown;
}
interface AnyMySqlQueryResultHKT extends MySqlQueryResultHKT {
  readonly type: any;
}
type MySqlQueryResultKind<TKind extends MySqlQueryResultHKT, TRow> = (TKind & {
  readonly row: TRow;
})['type'];
interface MySqlPreparedQueryConfig {
  execute: unknown;
  iterator: unknown;
}
interface MySqlPreparedQueryHKT {
  readonly $brand: 'MySqlPreparedQueryHKT';
  readonly config: unknown;
  readonly type: unknown;
}
/**
 * How a MySQL runtime wraps what a builder runs (see {@link QueryRuntimeHKT}), plus `row`: what the async runtime's
 * `iterator` yields for the builder
 */
interface MySqlRuntimeHKT extends QueryRuntimeHKT {
  readonly row: unknown;
}
type MySqlRuntimeKind<TRuntime extends MySqlRuntimeHKT, TResult, TRow = never> = TRuntime & {
  readonly result: TResult;
  readonly row: TRow;
};
/**
 * `prepare` and `execute` of a builder that runs on a session (implemented by `MySqlRunnableQuery`): typed by the
 * builder's runtime (see {@link MySqlRuntimeHKT}) for its result, and the row its async `iterator` yields
 */
interface MySqlRunnableQueryMethods<TRuntime extends MySqlRuntimeHKT, TResult, TRow = never> {
  /** Prepares the query on the session: run it with `execute` as many times as needed */
  prepare(): MySqlRuntimeKind<TRuntime, TResult, TRow>['prepared'];
  /**
   * Runs the query and returns a Promise of the result, with values for any `sql.placeholder()` it contains.
   *
   * Eager: the query is sent as soon as `execute` is called, whether or not the Promise is awaited. The builder
   * itself is lazy: awaiting it runs it the same way.
   */
  execute(placeholderValues?: Record<string, unknown>): MySqlRuntimeKind<TRuntime, TResult, TRow>['execute'];
}
type AnyMySqlMapper = (response: Record<string, unknown>[] | unknown[][] | {
  insertId: number;
  affectedRows: number;
}) => any;
/**
 * A prepared query of either runtime. `execute` is written once, over the runtime's {@link QueryRuntime}: the async
 * prepared query returns a Promise, the Effect one an Effect
 */
declare abstract class MySqlBasePreparedQuery implements PreparedQuery {
  /** Runs the query with it's params: returns what the runtime runs, a Promise or an Effect */
  protected executor: (params?: unknown[]) => unknown;
  protected query: Query;
  readonly mode: 'arrays' | 'objects' | 'raw';
  protected logger: PreparedQueryLogger;
  protected paramsInErrors: boolean | undefined;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  constructor(
  /** Runs the query with it's params: returns what the runtime runs, a Promise or an Effect */
  executor: (params?: unknown[]) => unknown, query: Query, mapper: AnyMySqlMapper | ((rows: any[]) => any) | undefined, mode: 'arrays' | 'objects' | 'raw', logger: PreparedQueryLogger, paramsInErrors: boolean | undefined);
  getQuery(): Query;
  /**
   * Runs the query with values for it's placeholders. A failure of the query fails with the runtime's query error
   * (`DrizzleQueryError` / `EffectDrizzleQueryError`)
   */
  execute(placeholderValues?: Record<string, unknown>): unknown;
}
interface MySqlTransactionConfig {
  withConsistentSnapshot?: boolean;
  accessMode?: 'read only' | 'read write';
  isolationLevel: 'read uncommitted' | 'read committed' | 'repeatable read' | 'serializable';
}
declare abstract class MySqlSession {
  protected dialect: MySqlDialect;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  constructor(dialect: MySqlDialect);
  abstract prepareQuery(query: Query, mode: 'arrays' | 'objects' | 'raw', mapper?: (rows: any) => any): MySqlBasePreparedQuery;
  execute(query: SQL): unknown;
  arrays(query: SQL): unknown;
  objects(query: SQL): unknown;
  protected getSetTransactionSQL(config: MySqlTransactionConfig): SQL | undefined;
  protected getStartTransactionSQL(config: MySqlTransactionConfig): SQL | undefined;
}
//#endregion
export { AnyMySqlMapper, AnyMySqlQueryResultHKT, MySqlBasePreparedQuery, MySqlPreparedQueryConfig, MySqlPreparedQueryHKT, MySqlQueryResultHKT, MySqlQueryResultKind, MySqlRunnableQueryMethods, MySqlRuntimeHKT, MySqlRuntimeKind, MySqlSession, MySqlTransactionConfig };