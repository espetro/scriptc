import { InferInsertModel } from "../table.js";
import { entityKind } from "../entity.js";
import { Simplify } from "../utils.js";
import { GetColumnData } from "../column.js";
import { Query } from "../sql/sql.js";
import { Logger } from "../logger.js";
import { AnyRelations } from "../relations.js";
import { PgDialect } from "../pg-core/dialect.js";
import { PgAsyncBoundQuery, PgAsyncPreparedQuery, PgAsyncSession, PgAsyncTransaction } from "../pg-core/async/session.js";
import { PgBasePreparedQuery, PgQueryResultHKT, PgRawRow, PgTransactionConfig, PreparedQueryConfig } from "../pg-core/session.js";
import { PgTable } from "../pg-core/table.js";
import { BatchMetrics, Connection, Pool, QueryResult, ShapeSpec } from "#postgres";
import { BatchItem, SettledQueryResult } from "../batch.js";
import { PgColumn } from "../pg-core/columns/common.js";
//#region src/postgres/session.d.ts
type PostgresClient = Pool | Connection;
type PostgresBulkInsertOptions = Pick<NonNullable<Parameters<Pool['bulkInsert']>[3]>, 'chunk' | 'atomic' | 'onProgress' | 'timeout' | 'signal'>;
type PostgresBulkUpdateOptions<TBy = PgColumn | readonly [PgColumn, ...PgColumn[]]> = Pick<Parameters<Pool['bulkUpdate']>[3], 'chunk' | 'atomic' | 'onProgress' | 'timeout' | 'signal'> & {
  by: TBy;
};
type PostgresBulkInsertValue<TTable extends PgTable> = InferInsertModel<TTable>;
type PostgresBulkKeys<TTable extends PgTable, TBy> = { [K in keyof TTable['_']['columns'] & string]: TTable['_']['columns'][K] extends (TBy extends readonly unknown[] ? TBy[number] : TBy) ? K : never; }[keyof TTable['_']['columns'] & string];
type PostgresBulkUpdateValue<TTable extends PgTable, TBy> = Simplify<{ [K in PostgresBulkKeys<TTable, TBy>]: GetColumnData<TTable['_']['columns'][K], 'raw'>; } & { [K in Exclude<keyof InferInsertModel<TTable> & string, PostgresBulkKeys<TTable, TBy>>]?: GetColumnData<TTable['_']['columns'][K]> | undefined; }>;
type PostgresBulkResult = Omit<QueryResult<never>, 'metrics' | 'debug'>;
type PostgresBatchOptions = PostgresBatchTransactionOptions & {
  /**
   * Return the batch's telemetry from the driver as `response.metrics`: each query's metrics plus what the batch
   * did as a whole, such as it's network round trips and how many statements the server parsed or reused.
   * `true` gives milliseconds as floats, `'ms'` whole milliseconds, `'us'` whole microseconds.
   */
  metrics?: boolean | 'ms' | 'us';
};
type PostgresBatchTransactionOptions = {
  /** `snapshot` cannot be used with `isolation: 'read uncommitted' | 'read committed'` */
  isolation?: 'serializable' | 'repeatable read' | 'read committed' | 'read uncommitted';
  readOnly?: boolean;
  deferrable?: boolean;
  snapshot?: undefined;
} | {
  /** `snapshot` needs `isolation: 'repeatable read' | 'serializable'` */
  isolation: 'serializable' | 'repeatable read';
  readOnly?: boolean;
  deferrable?: boolean;
  /** Run the transaction on a snapshot exported by another transaction (`pg_export_snapshot()`) */
  snapshot: string;
};
/**
 * One item of `batch`, `pipeline` or `parallel`: a query builder, a prepared query (`.prepare()`), or a prepared
 * query with bound placeholder values (`.prepare().bind({ … })`). Prepared items run under their statement name,
 * so the server parses them once per connection and reuses the plan.
 */
type PostgresBatchItem = BatchItem<'pg'> | PgAsyncPreparedQuery<any> | PgAsyncBoundQuery<any>;
/** What one {@link PostgresBatchItem} resolves to, the same value awaiting it on it's own would give. */
type PostgresBatchItemResult<TItem> = TItem extends {
  readonly _: {
    readonly result: infer TResult;
  };
} ? TResult : TItem extends {
  readonly prepared: {
    execute(...args: any[]): Promise<infer TResult>;
  };
} ? TResult : TItem extends {
  execute(...args: any[]): Promise<infer TResult>;
} ? TResult : never;
type PostgresBatchResponse<T extends readonly PostgresBatchItem[]> = { [K in keyof T]: PostgresBatchItemResult<T[K]>; };
/** A batch's results together with the driver's telemetry for it, when `metrics` is on. */
type PostgresBatchResponseWithMetrics<T extends readonly PostgresBatchItem[]> = PostgresBatchResponse<T> & {
  metrics: BatchMetrics;
};
type PostgresSettledBatchResponse<T extends readonly PostgresBatchItem[]> = { [K in keyof T]: SettledQueryResult<PostgresBatchItemResult<T[K]>>; };
interface PostgresSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
/** A prepared query of either runtime of the `drizzle-orm/postgres` drivers, with what the pool needs from it */
interface PostgresMultiPrepared extends PgBasePreparedQuery {
  /** The server-side prepared statement name, when the query was created with `.prepare()` */
  readonly name?: string;
  readonly shape?: ShapeSpec;
}
declare class PostgresSession<TRelations extends AnyRelations> extends PgAsyncSession<PostgresQueryResultHKT, TRelations> {
  private client;
  private relations;
  private options;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: PostgresClient, dialect: PgDialect, relations: TRelations, options?: PostgresSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', name: string | boolean, mapper: ((rows: any[]) => any) | undefined, shape?: ShapeSpec): PostgresPreparedQuery<T>;
  /** Atomic: runs all queries in one transaction on a single pooled connection */
  batch<U extends PostgresBatchItem, T extends Readonly<[U, ...U[]]>>(queries: T, options?: PostgresBatchOptions): Promise<any[]>;
  /**
   * Non-atomic: pipelines all queries on a single pooled connection, each in it's own autocommit
   *
   * Never throws on a query failure: resolves with one `PromiseSettledResult` per query, in input order
   */
  pipeline<U extends PostgresBatchItem, T extends Readonly<[U, ...U[]]>>(queries: T): Promise<SettledQueryResult<any>[]>;
  /**
   * Non-atomic: fans queries out across pooled connections concurrently
   *
   * Never throws on a query failure: resolves with one `PromiseSettledResult` per query, in input order
   */
  parallel<U extends PostgresBatchItem, T extends Readonly<[U, ...U[]]>>(queries: T): Promise<SettledQueryResult<any>[]>;
  bulkInsert(table: PgTable, rows: readonly Record<string, unknown>[], options?: PostgresBulkInsertOptions): Promise<PostgresBulkResult>;
  bulkUpdate(table: PgTable, rows: readonly Record<string, unknown>[], options: PostgresBulkUpdateOptions): Promise<PostgresBulkResult>;
  private queryError;
  private buildMulti;
  transaction<T>(transaction: (tx: PostgresTransaction<TRelations>) => Promise<T>, config?: PgTransactionConfig | undefined): Promise<T>;
}
declare class PostgresTransaction<TRelations extends AnyRelations> extends PgAsyncTransaction<PostgresQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  /**
   * Inserts rows in bulk as multi-row `values` statements, filling `$defaultFn` / `$onUpdateFn` like `tx.insert(...)`
   *
   * A cell a row leaves out gets the column's database default, and a column no row sets is left out of the statement
   */
  bulkInsert<TTable extends PgTable>(table: TTable, rows: readonly PostgresBulkInsertValue<TTable>[], options?: PostgresBulkInsertOptions): Promise<PostgresBulkResult>;
  /**
   * Updates rows in bulk via driver-side `unnest`, matched by `by` key column(s), filling `$onUpdateFn` like `tx.update(...)`
   *
   * Every row must set the same columns, except for the ones filled by `$onUpdateFn`
   */
  bulkUpdate<TTable extends PgTable, TBy extends TTable['_']['columns'][keyof TTable['_']['columns']] | readonly [TTable['_']['columns'][keyof TTable['_']['columns']], ...TTable['_']['columns'][keyof TTable['_']['columns']][]]>(table: TTable, rows: readonly PostgresBulkUpdateValue<TTable, TBy>[], options: PostgresBulkUpdateOptions<TBy>): Promise<PostgresBulkResult>;
  transaction<T>(transaction: (tx: PostgresTransaction<TRelations>) => Promise<T>): Promise<T>;
}
type PostgresQueryResult<T> = Omit<QueryResult<T>, 'metrics' | 'debug'>;
interface PostgresQueryResultHKT extends PgQueryResultHKT {
  type: Simplify<Omit<QueryResult<PgRawRow<this['row']>>, 'metrics' | 'debug'>>;
}
declare class PostgresPreparedQuery<T extends PreparedQueryConfig> extends PgAsyncPreparedQuery<T> {
  readonly shape?: ShapeSpec | undefined;
  /** The server-side prepared statement name, when the query was created with `.prepare()` */
  readonly name?: string | undefined;
  static readonly [entityKind]: string;
  constructor(executor: (params?: unknown[]) => Promise<any>, query: Query, mapper: ((rows: any[]) => any) | undefined, mode: 'arrays' | 'objects' | 'raw' | 'call', logger: Logger, shape?: ShapeSpec | undefined, paramsInErrors?: boolean,
  /** The server-side prepared statement name, when the query was created with `.prepare()` */
  name?: string | undefined);
}
//#endregion
export { PostgresBatchItem, PostgresBatchItemResult, PostgresBatchOptions, PostgresBatchResponse, PostgresBatchResponseWithMetrics, PostgresBatchTransactionOptions, PostgresBulkInsertOptions, PostgresBulkInsertValue, PostgresBulkKeys, PostgresBulkResult, PostgresBulkUpdateOptions, PostgresBulkUpdateValue, PostgresClient, PostgresMultiPrepared, PostgresPreparedQuery, PostgresQueryResult, PostgresQueryResultHKT, PostgresSession, PostgresSessionOptions, PostgresSettledBatchResponse, PostgresTransaction };