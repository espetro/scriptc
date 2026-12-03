import { entityKind } from "../../entity.js";
import { Query } from "../../sql/sql.js";
import { AnyRelations } from "../../relations.js";
import { QueryEffectHKTBase } from "../../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
import { EffectDrizzleQueryError } from "../../effect-core/errors.js";
import { PgDialect } from "../../pg-core/dialect.js";
import { PgTransactionConfig, PreparedQueryConfig } from "../../pg-core/session.js";
import { PgTable } from "../../pg-core/table.js";
import { BatchMetrics, ShapeSpec } from "#postgres";
import { DrizzlePostgresClient } from "#postgres/effect/core";
import * as Result from "effect/Result";
import { PgEffectBoundQuery, PgEffectPreparedQuery, PgEffectSession, PgEffectTransaction } from "../../pg-core/effect/session.js";
import { BatchItem } from "../../batch.js";
import { SqlError } from "effect/sql/SqlError";
import { EffectLoggerShape } from "../../effect-core/logger.js";
import { PgColumn } from "../../pg-core/columns/common.js";
import { PostgresBatchOptions, PostgresBulkInsertOptions, PostgresBulkInsertValue, PostgresBulkResult, PostgresBulkUpdateOptions, PostgresBulkUpdateValue, PostgresQueryResultHKT as EffectPostgresQueryResultHKT } from "../session.js";
//#region src/postgres/effect/session.d.ts
interface EffectPostgresQueryEffectHKT extends QueryEffectHKTBase {
  readonly error: EffectDrizzleQueryError;
  readonly context: never;
}
/** The async options without the ones that Effect replaces, with `onProgress` as an Effect that needs `R` */
type EffectPostgresBulkInsertOptions<R = never> = Omit<PostgresBulkInsertOptions, 'timeout' | 'signal' | 'onProgress'> & Pick<DrizzlePostgresClient.BulkInsertOptions<R>, 'onProgress'>;
type EffectPostgresBulkUpdateOptions<TBy = PgColumn | readonly [PgColumn, ...PgColumn[]], R = never> = Omit<PostgresBulkUpdateOptions<TBy>, 'timeout' | 'signal' | 'onProgress'> & Pick<DrizzlePostgresClient.BulkUpdateOptions<R>, 'onProgress'>;
/**
 * One item of `batch`, `pipeline` or `parallel`: a query builder, a prepared query (`.prepare()`), or a prepared
 * query with bound placeholder values (`.prepare().bind({ … })`), the items the async driver takes. Prepared items
 * run under their statement name, so the server parses them once per connection and reuses the plan.
 */
type EffectPostgresBatchItem = BatchItem<'pg'> | PgEffectPreparedQuery<any, any> | PgEffectBoundQuery<any, any>;
/** What one {@link EffectPostgresBatchItem} gives, the same value running it on it's own would give. */
type EffectPostgresBatchItemResult<TItem> = TItem extends {
  readonly _: {
    readonly result: infer TResult;
  };
} ? TResult : TItem extends {
  readonly prepared: {
    execute(...args: any[]): Effect.Effect<infer TResult, any, any>;
  };
} ? TResult : TItem extends {
  execute(...args: any[]): Effect.Effect<infer TResult, any, any>;
} ? TResult : never;
type EffectPostgresBatchResponse<T extends readonly EffectPostgresBatchItem[]> = { [K in keyof T]: EffectPostgresBatchItemResult<T[K]>; };
/** A batch's results together with the driver's telemetry for it, when `metrics` is on. */
type EffectPostgresBatchResponseWithMetrics<T extends readonly EffectPostgresBatchItem[]> = EffectPostgresBatchResponse<T> & {
  metrics: BatchMetrics;
};
/** One Result per statement of a `pipeline` or `parallel`: it's value, or the error it failed with */
type EffectPostgresSettledBatchResponse<T extends readonly EffectPostgresBatchItem[]> = { [K in keyof T]: Result.Result<EffectPostgresBatchItemResult<T[K]>, EffectDrizzleQueryError>; };
type EffectPostgresPipelineResponse<T extends readonly EffectPostgresBatchItem[]> = EffectPostgresSettledBatchResponse<T>;
interface EffectPostgresSessionOptions {
  logger: EffectLoggerShape;
  paramsInErrors?: boolean;
}
declare class EffectPostgresPreparedQuery<T extends PreparedQueryConfig, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends PgEffectPreparedQuery<T, TEffectHKT> {
  readonly shape: ShapeSpec | undefined;
  /** The server-side prepared statement name, when the query was created with `.prepare()` */
  readonly name: string | undefined;
  static readonly [entityKind]: string;
  constructor(executor: (params?: unknown[]) => Effect.Effect<unknown, unknown, unknown>, query: Query, mapper: ((rows: any[]) => any) | undefined, mode: 'arrays' | 'objects' | 'raw' | 'call', logger: EffectLoggerShape, shape: ShapeSpec | undefined, paramsInErrors: boolean | undefined,
  /** The server-side prepared statement name, when the query was created with `.prepare()` */
  name: string | undefined);
}
declare class EffectPostgresSession<TRelations extends AnyRelations> extends PgEffectSession<EffectPostgresQueryEffectHKT, EffectPostgresQueryResultHKT, TRelations> {
  private client;
  protected relations: TRelations;
  private options;
  static readonly [entityKind]: string;
  constructor(client: DrizzlePostgresClient.DrizzlePostgresClient, dialect: PgDialect, relations: TRelations, options: EffectPostgresSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', name: string | boolean, mapper?: (rows: any[]) => any, shape?: ShapeSpec): EffectPostgresPreparedQuery<T, EffectPostgresQueryEffectHKT>;
  /**
   * The items as the pool's queries, built and logged as the async driver does. Inside a transaction there is no
   * pool to run them on, as for the async driver's transaction.
   */
  private buildMulti;
  /** A query's error, with the driver's error as an `SqlError`, as a query run on it's own gives it */
  private queryError;
  /**
   * Atomic: runs all queries in one transaction on a single pooled connection
   *
   * A query's error fails it as an `EffectDrizzleQueryError`. An error of no query, such as a failed connection, the
   * snapshot import or a deferred constraint at COMMIT, fails it as an `SqlError`
   */
  batch(queries: readonly EffectPostgresBatchItem[], options?: PostgresBatchOptions): Effect.Effect<any[], EffectDrizzleQueryError | SqlError>;
  /**
   * Non-atomic: pipelines all queries on a single pooled connection, each in it's own autocommit
   *
   * Never fails on a query failure: one Result per query, in input order. Fails with an `SqlError` when there is no
   * connection to run them on
   */
  pipeline(queries: readonly EffectPostgresBatchItem[]): Effect.Effect<Result.Result<any, EffectDrizzleQueryError>[], SqlError>;
  /**
   * Non-atomic: fans queries out across pooled connections concurrently. Inside a transaction the queries share it's
   * connection, so they run one at a time
   *
   * A failing query does not fail the others: each gives it's own `Result`, in input order
   */
  parallel(queries: readonly EffectPostgresBatchItem[]): Effect.Effect<Result.Result<unknown, EffectDrizzleQueryError>[]>;
  bulkInsert<R = never>(table: PgTable, rows: readonly Record<string, unknown>[], options?: EffectPostgresBulkInsertOptions<R>): Effect.Effect<PostgresBulkResult, DrizzlePostgresClient.BulkError, R>;
  bulkUpdate<R = never>(table: PgTable, rows: readonly Record<string, unknown>[], options: EffectPostgresBulkUpdateOptions<PgColumn | readonly [PgColumn, ...PgColumn[]], R>): Effect.Effect<PostgresBulkResult, DrizzlePostgresClient.BulkError, R>;
  /** As the async driver's transaction: the same settings go to the driver, and a snapshot is set inside */
  transaction<A, E, R>(transaction: (tx: EffectPostgresTransaction<TRelations>) => Effect.Effect<A, E, R>, config?: PgTransactionConfig): Effect.Effect<A, E | SqlError, R>;
}
declare class EffectPostgresTransaction<TRelations extends AnyRelations> extends PgEffectTransaction<EffectPostgresQueryEffectHKT, EffectPostgresQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  transaction<A, E, R>(transaction: (tx: PgEffectTransaction<EffectPostgresQueryEffectHKT, EffectPostgresQueryResultHKT, TRelations>) => Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError, R>;
  /**
   * Inserts rows in bulk as multi-row `values` statements, filling `$defaultFn` / `$onUpdateFn` like `tx.insert(...)`
   *
   * A cell a row leaves out gets the column's database default, and a column no row sets is left out of the statement
   */
  bulkInsert<TTable extends PgTable, R = never>(table: TTable, rows: readonly PostgresBulkInsertValue<TTable>[], options?: EffectPostgresBulkInsertOptions<R>): Effect.Effect<PostgresBulkResult, DrizzlePostgresClient.BulkError, R>;
  /**
   * Updates rows in bulk via driver-side `unnest`, matched by `by` key column(s), filling `$onUpdateFn` like `tx.update(...)`
   *
   * Every row must set the same columns, except for the ones filled by `$onUpdateFn`
   */
  bulkUpdate<TTable extends PgTable, TBy extends TTable['_']['columns'][keyof TTable['_']['columns']] | readonly [TTable['_']['columns'][keyof TTable['_']['columns']], ...TTable['_']['columns'][keyof TTable['_']['columns']][]], R = never>(table: TTable, rows: readonly PostgresBulkUpdateValue<TTable, TBy>[], options: EffectPostgresBulkUpdateOptions<TBy, R>): Effect.Effect<PostgresBulkResult, DrizzlePostgresClient.BulkError, R>;
}
//#endregion
export { EffectPostgresBatchItem, EffectPostgresBatchItemResult, type PostgresBatchOptions as EffectPostgresBatchOptions, EffectPostgresBatchResponse, EffectPostgresBatchResponseWithMetrics, EffectPostgresBulkInsertOptions, EffectPostgresBulkUpdateOptions, EffectPostgresPipelineResponse, EffectPostgresPreparedQuery, EffectPostgresQueryEffectHKT, type EffectPostgresQueryResultHKT, EffectPostgresSession, EffectPostgresSessionOptions, EffectPostgresSettledBatchResponse, EffectPostgresTransaction };