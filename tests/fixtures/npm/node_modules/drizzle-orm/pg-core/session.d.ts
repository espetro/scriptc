import { PgDialect } from "./dialect.js";
import { entityKind } from "../entity.js";
import { Query, SQL } from "../sql/sql.js";
import { PreparedQueryLogger } from "../runtime/core.js";
import { PreparedQuery } from "../session.js";
import { QueryRuntimeHKT, QueryRuntimeKind } from "../query-builders/runtime.js";
//#region src/pg-core/session.d.ts
interface PreparedQueryConfig {
  execute: unknown;
}
/** What a prepared query logs it's queries with: a `Logger`, or an Effect logger whose `logQuery` is an Effect */
type PgPreparedQueryLogger = PreparedQueryLogger;
/**
 * A prepared query of either runtime. `execute` is written once, over the runtime's {@link QueryRuntime}: the async
 * prepared query returns a Promise, the Effect one an Effect
 */
declare abstract class PgBasePreparedQuery implements PreparedQuery {
  /** Runs the query with it's params: returns what the runtime runs, a Promise or an Effect */
  protected executor: (params?: unknown[]) => unknown;
  protected query: Query;
  readonly mode: 'arrays' | 'objects' | 'raw' | 'call';
  protected logger: PgPreparedQueryLogger;
  protected paramsInErrors: boolean | undefined;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  constructor(
  /** Runs the query with it's params: returns what the runtime runs, a Promise or an Effect */
  executor: (params?: unknown[]) => unknown, query: Query, mapper: ((rows: any[]) => any) | undefined, mode: 'arrays' | 'objects' | 'raw' | 'call', logger: PgPreparedQueryLogger, paramsInErrors: boolean | undefined);
  getQuery(): Query;
  /**
   * Runs the query with values for it's placeholders. A failure of the query fails with the runtime's query error
   * (`DrizzleQueryError` / `EffectDrizzleQueryError`)
   */
  execute(placeholderValues?: Record<string, unknown>): unknown;
}
/**
 * A prepared query of either runtime with values for it's placeholders, not run yet: an item of `batch`, `pipeline`
 * and `parallel` of the `drizzle-orm/postgres` drivers. Created by the runtime's `bind`.
 */
declare class PgBoundQuery {
  readonly prepared: PgBasePreparedQuery;
  readonly placeholderValues: Record<string, unknown>;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  constructor(prepared: PgBasePreparedQuery, placeholderValues: Record<string, unknown>);
}
/**
 * `prepare` and `execute` of a builder that runs on a session (implemented by `PgRunnableQuery`): typed by the
 * builder's runtime (see {@link QueryRuntimeHKT}) for its result
 */
interface PgRunnableQueryMethods<TRuntime extends QueryRuntimeHKT, TResult> {
  /**
   * Create a prepared statement for this query. This allows
   * the database to remember this query for the given session
   * and call it by name, rather than specifying the full query.
   *
   * {@link https://www.postgresql.org/docs/current/sql-prepare.html | Postgres prepare documentation}
   */
  prepare(name?: string): QueryRuntimeKind<TRuntime, TResult>['prepared'];
  /**
   * Runs the query and returns a Promise of the result, with values for any `sql.placeholder()` it contains.
   *
   * Eager: the query is sent as soon as `execute` is called, whether or not the Promise is awaited. The builder
   * itself is lazy: awaiting it runs it the same way, and passing it to a batch runs it there instead.
   */
  execute(placeholderValues?: Record<string, unknown>): QueryRuntimeKind<TRuntime, TResult>['execute'];
}
type PgTransactionConfig = {
  /** `snapshot` cannot be used with `isolationLevel: 'read uncommitted' | 'read committed'` */
  isolationLevel?: 'read uncommitted' | 'read committed' | 'repeatable read' | 'serializable' | undefined;
  accessMode?: 'read only' | 'read write' | undefined;
  deferrable?: boolean | undefined;
  snapshot?: undefined;
} | {
  /** `snapshot` needs `isolationLevel: 'repeatable read' | 'serializable'`: the server default, `read committed`, can't import one */
  isolationLevel: 'repeatable read' | 'serializable';
  accessMode?: 'read only' | 'read write' | undefined;
  deferrable?: boolean | undefined;
  /** Run the transaction on a snapshot exported by another transaction (`pg_export_snapshot()`) */
  snapshot: string;
};
declare abstract class PgSession {
  protected dialect: PgDialect;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  constructor(dialect: PgDialect);
  abstract prepareQuery(query: Query,
  /**
   * `call` - `objects` rows of `db.call`: it's mapper only picks the row, no codecs run, so drivers must not apply
   * the typecasts they do for codec-decoded (mapped) queries
   */
  mode: 'arrays' | 'objects' | 'raw' | 'call', name: string | boolean, mapper: ((rows: unknown[]) => any) | undefined,
  /** Usef for driver-side mapping if supported by driver & compatible */
  driverShape?: unknown): PgBasePreparedQuery;
  execute(query: SQL): unknown;
  arrays(query: SQL): unknown;
  objects(query: SQL): unknown;
  private runSQL;
}
interface PgQueryResultHKT {
  readonly $brand: 'PgQueryResultHKT';
  readonly row: unknown;
  readonly type: unknown;
}
type PgQueryResultKind<TKind extends PgQueryResultHKT, TRow> = (TKind & {
  readonly row: TRow;
})['type'];
type PgRawRow<TRow> = TRow extends 'unknown' ? Record<string, unknown> : TRow;
//#endregion
export { PgBasePreparedQuery, PgBoundQuery, PgPreparedQueryLogger, PgQueryResultHKT, PgQueryResultKind, PgRawRow, PgRunnableQueryMethods, PgSession, PgTransactionConfig, PreparedQueryConfig };