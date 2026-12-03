import { PgDialect } from "../dialect.js";
import { PgBasePreparedQuery, PgBoundQuery, PgQueryResultHKT, PgSession, PgTransactionConfig, PreparedQueryConfig } from "../session.js";
import { PgAsyncDatabase } from "./db.js";
import { entityKind } from "../../entity.js";
import { Query, SQL } from "../../sql/sql.js";
import { Logger } from "../../logger.js";
import { MigrationConfig, MigrationMeta, MigratorInitFailResponse } from "../../migrator.js";
import { AnyRelations, EmptyRelations } from "../../relations.js";
import { QueryRuntimeHKT } from "../../query-builders/runtime.js";
//#region src/pg-core/async/session.d.ts
/**
 * A prepared query with it's placeholder values bound, so it can run as one item of a batch:
 *
 * ```ts
 * const getUser = db.select().from(users).where(eq(users.id, sql.placeholder('id'))).prepare('get_user');
 * const [alice, bob] = await db.batch([getUser.bind({ id: 1 }), getUser.bind({ id: 2 })]);
 * ```
 *
 * Accepted by `batch`, `pipeline` and `parallel` of the `drizzle-orm/postgres` driver, which run it under the
 * prepared statement's name. Created by {@link PgAsyncPreparedQuery.bind}.
 */
declare class PgAsyncBoundQuery<T extends PreparedQueryConfig> extends PgBoundQuery {
  static readonly [entityKind]: string;
  readonly prepared: PgAsyncPreparedQuery<T>;
  constructor(prepared: PgAsyncPreparedQuery<T>, placeholderValues: Record<string, unknown>);
}
interface PgAsyncPreparedQuery<T extends PreparedQueryConfig> {
  /**
   * Runs the query with values for it's placeholders and returns a Promise of the result.
   *
   * Eager: the query is sent as soon as `execute` is called, whether or not the Promise is awaited. To hand the
   * query and it's values to something that runs it later, such as a batch, use {@link bind}.
   */
  execute(placeholderValues?: Record<string, unknown>): Promise<T['execute']>;
}
declare class PgAsyncPreparedQuery<T extends PreparedQueryConfig> extends PgBasePreparedQuery {
  static readonly [entityKind]: string;
  constructor(executor: (params?: unknown[]) => Promise<any>, query: Query, mapper: ((rows: any[]) => any) | undefined, mode: 'arrays' | 'objects' | 'raw' | 'call', logger: Logger, paramsInErrors: boolean | undefined);
  /**
   * Pairs this query with values for it's placeholders without running it: the lazy counterpart of
   * {@link execute}. Nothing is sent until the result is run as an item of `batch`, `pipeline` or `parallel`
   * of the `drizzle-orm/postgres` driver, which runs it under this query's statement name:
   *
   * ```ts
   * const [alice, bob] = await db.batch([getUser.bind({ id: 1 }), getUser.bind({ id: 2 })]);
   * ```
   *
   * Other drivers' batches don't accept it.
   */
  bind(placeholderValues?: Record<string, unknown>): PgAsyncBoundQuery<T>;
}
type PgAsyncPreparedQueryOf<TResult> = PgAsyncPreparedQuery<PreparedQueryConfig & {
  execute: TResult;
}>;
/** Builders of the async runtime run as Promises */
interface PgAsyncRuntimeHKT extends QueryRuntimeHKT {
  readonly execute: Promise<this['result']>;
  readonly prepared: PgAsyncPreparedQueryOf<this['result']>;
}
interface BasePgAsyncSession {
  execute<T>(query: SQL): Promise<T[]>;
  arrays<T>(query: SQL): Promise<T[]>;
  objects<T>(query: SQL): Promise<T[]>;
}
declare abstract class BasePgAsyncSession extends PgSession {
  static readonly [entityKind]: string;
  abstract prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', name: string | boolean, mapper?: (rows: any[]) => any, driverShape?: unknown): PgAsyncPreparedQuery<T>;
}
declare abstract class PgAsyncSession<TQueryResult extends PgQueryResultHKT = PgQueryResultHKT, TRelations extends AnyRelations = EmptyRelations> extends BasePgAsyncSession {
  static readonly [entityKind]: string;
  abstract transaction<T>(transaction: (tx: PgAsyncTransaction<TQueryResult, TRelations>) => Promise<T>, config?: PgTransactionConfig): Promise<T>;
}
declare abstract class PgAsyncTransaction<TQueryResult extends PgQueryResultHKT, TRelations extends AnyRelations = EmptyRelations> extends PgAsyncDatabase<TQueryResult, TRelations> {
  protected readonly nestedIndex: number;
  static readonly [entityKind]: string;
  constructor(dialect: PgDialect, session: PgAsyncSession<any, any>, relations: TRelations, nestedIndex: number | undefined, parseRqbJson: boolean | undefined);
  rollback(): never;
  setTransaction(config: PgTransactionConfig): Promise<unknown>;
  abstract transaction<T>(transaction: (tx: PgAsyncTransaction<TQueryResult, TRelations>) => Promise<T>): Promise<T>;
}
/** Runs the shared Postgres migrator (`up-migrations/pg-program.ts`) with Promises */
declare function migrate(migrations: MigrationMeta[], db: PgAsyncDatabase<PgQueryResultHKT, any>, config: string | MigrationConfig): Promise<void | MigratorInitFailResponse>;
//#endregion
export { BasePgAsyncSession, PgAsyncBoundQuery, PgAsyncPreparedQuery, PgAsyncRuntimeHKT, PgAsyncSession, PgAsyncTransaction, migrate };