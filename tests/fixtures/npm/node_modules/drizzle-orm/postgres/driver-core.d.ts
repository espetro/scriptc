import { PostgresBatchItem, PostgresBatchOptions, PostgresBatchResponse, PostgresBatchResponseWithMetrics, PostgresBulkInsertOptions, PostgresBulkInsertValue, PostgresBulkResult, PostgresBulkUpdateOptions, PostgresBulkUpdateValue, PostgresQueryResultHKT, PostgresSettledBatchResponse, PostgresTransaction } from "./session.js";
import { entityKind } from "../entity.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import { PgAsyncDatabase } from "../pg-core/async/db.js";
import { PgTransactionConfig } from "../pg-core/session.js";
import { PgTable } from "../pg-core/table.js";
//#region src/postgres/driver-core.d.ts
declare class PostgresDatabase<TRelations extends AnyRelations = EmptyRelations> extends PgAsyncDatabase<PostgresQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  transaction<T>(transaction: (tx: PostgresTransaction<TRelations>) => Promise<T>, config?: PgTransactionConfig): Promise<T>;
  /**
   * Runs multiple queries at once in transaction
   *
   * Failing query will throw, stop remaining queries and roll back entire batch
   *
   * Takes query builders, prepared queries, and prepared queries with bound placeholder values. Prepared items
   * run under their statement name, so they are parsed once per connection:
   *
   * ```ts
   * const getUser = db.select().from(users).where(eq(users.id, sql.placeholder('id'))).prepare('get_user');
   * const [alice, bob, inserted, allUsers] = await db.batch([
   *   getUser.bind({ id: 1 }),
   *   getUser.bind({ id: 2 }),
   *   db.insert(users).values({ name: 'John' }).returning(),
   *   db.select().from(users),
   * ]);
   * ```
   *
   * With `metrics` on, the response also carries the driver's telemetry for the batch as `response.metrics`.
   */
  batch<U extends PostgresBatchItem, T extends Readonly<[U, ...U[]]>>(batch: T, options: PostgresBatchOptions & {
    metrics: true | 'ms' | 'us';
  }): Promise<PostgresBatchResponseWithMetrics<T>>;
  batch<U extends PostgresBatchItem, T extends Readonly<[U, ...U[]]>>(batch: T, options?: PostgresBatchOptions): Promise<PostgresBatchResponse<T>>;
  /**
   * Pipelines queries back-to-back on a single pooled connection, without a transaction
   *
   * Never throws because of a failing query
   *
   * Failing query does not stop or roll back the others
   *
   * Takes the same items as `batch`:
   *
   * ```ts
   * const getUser = db.select().from(users).where(eq(users.id, sql.placeholder('id'))).prepare('get_user');
   * const [alice, bob, inserted, allUsers] = await db.pipeline([
   *   getUser.bind({ id: 1 }),
   *   getUser.bind({ id: 2 }),
   *   db.insert(users).values({ name: 'John' }).returning(),
   *   db.select().from(users),
   * ]);
   * // each is `{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }`
   * ```
   */
  pipeline<U extends PostgresBatchItem, T extends Readonly<[U, ...U[]]>>(batch: T): Promise<PostgresSettledBatchResponse<T>>;
  /**
   * Runs queries concurrently, fanned out across pooled connections, without a transaction
   *
   * Never throws because of a failing query
   *
   * Failing query does not stop or roll back the others
   *
   * Takes the same items as `batch`:
   *
   * ```ts
   * const getUser = db.select().from(users).where(eq(users.id, sql.placeholder('id'))).prepare('get_user');
   * const [alice, bob, inserted, allUsers] = await db.parallel([
   *   getUser.bind({ id: 1 }),
   *   getUser.bind({ id: 2 }),
   *   db.insert(users).values({ name: 'John' }).returning(),
   *   db.select().from(users),
   * ]);
   * // each is `{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }`
   * ```
   */
  parallel<U extends PostgresBatchItem, T extends Readonly<[U, ...U[]]>>(batch: T): Promise<PostgresSettledBatchResponse<T>>;
  /**
   * Inserts rows in bulk as multi-row `values` statements, filling `$defaultFn` / `$onUpdateFn` like `db.insert(...)`
   *
   * A cell a row leaves out gets the column's database default, and a column no row sets is left out of the statement
   *
   * Atomic by default: rows are split into chunks pipelined in one transaction - pass `atomic: false` to commit per chunk
   *
   * @example
   * ```ts
   * await db.bulkInsert(users, [{ name: 'John' }, { name: 'Jane' }]);
   * ```
   */
  bulkInsert<TTable extends PgTable>(table: TTable, rows: readonly PostgresBulkInsertValue<TTable>[], options?: PostgresBulkInsertOptions): Promise<PostgresBulkResult>;
  /**
   * Updates rows in bulk via driver-side `unnest`, matched by `by` key column(s), filling `$onUpdateFn` like `db.update(...)`
   *
   * Every row must set the same columns, except for the ones filled by `$onUpdateFn`
   *
   * Atomic by default: rows are split into chunks pipelined in one transaction - pass `atomic: false` to commit per chunk
   *
   * @example
   * ```ts
   * await db.bulkUpdate(users, [{ id: 1, name: 'John' }, { id: 2, name: 'Jane' }], { by: users.id });
   * ```
   */
  bulkUpdate<TTable extends PgTable, TBy extends TTable['_']['columns'][keyof TTable['_']['columns']] | readonly [TTable['_']['columns'][keyof TTable['_']['columns']], ...TTable['_']['columns'][keyof TTable['_']['columns']][]]>(table: TTable, rows: readonly PostgresBulkUpdateValue<TTable, TBy>[], options: PostgresBulkUpdateOptions<TBy>): Promise<PostgresBulkResult>;
}
//#endregion
export { PostgresDatabase };