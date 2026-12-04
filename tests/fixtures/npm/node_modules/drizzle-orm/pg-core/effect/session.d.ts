import { PgDialect } from "../dialect.js";
import { PgBasePreparedQuery, PgBoundQuery, PgQueryResultHKT, PgSession, PgTransactionConfig, PreparedQueryConfig } from "../session.js";
import { PgEffectDatabase } from "./db.js";
import { entityKind } from "../../entity.js";
import { Query, SQL } from "../../sql/sql.js";
import { MigrationConfig, MigrationMeta } from "../../migrator.js";
import { AnyRelations, EmptyRelations } from "../../relations.js";
import { QueryEffectHKTBase, QueryEffectKind } from "../../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
import { EffectTransactionRollbackError, MigratorInitError } from "../../effect-core/errors.js";
import { QueryRuntimeHKT } from "../../query-builders/runtime.js";
import { SqlError } from "effect/sql/SqlError";
import { EffectLoggerShape } from "../../effect-core/logger.js";
//#region src/pg-core/effect/session.d.ts
interface PgEffectPreparedQuery<T extends PreparedQueryConfig, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> {
  /** Runs the query with values for it's placeholders. A failed query fails with an `EffectDrizzleQueryError` */
  execute(placeholderValues?: Record<string, unknown>): QueryEffectKind<TEffectHKT, T['execute']>;
}
declare class PgEffectPreparedQuery<T extends PreparedQueryConfig, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends PgBasePreparedQuery {
  static readonly [entityKind]: string;
  constructor(executor: (params?: unknown[]) => Effect.Effect<unknown, unknown, unknown>, query: Query, mapper: ((rows: any[]) => any) | undefined, mode: 'arrays' | 'objects' | 'raw' | 'call', logger: EffectLoggerShape, paramsInErrors: boolean | undefined);
  /**
   * Pairs this query with values for it's placeholders without running it: the lazy counterpart of
   * {@link execute}. Nothing is sent until the result is run as an item of `batch`, `pipeline` or `parallel`
   * of the `drizzle-orm/postgres/effect` driver, which runs it under this query's statement name:
   *
   * ```ts
   * const [alice, bob] = yield* db.batch([getUser.bind({ id: 1 }), getUser.bind({ id: 2 })]);
   * ```
   *
   * Other drivers' batches don't accept it.
   */
  bind(placeholderValues?: Record<string, unknown>): PgEffectBoundQuery<T, TEffectHKT>;
}
/**
 * A prepared query paired with values for it's placeholders, not run yet:
 *
 * ```ts
 * const getUser = db.select().from(users).where(eq(users.id, sql.placeholder('id'))).prepare('get_user');
 * const [alice, bob] = yield* db.batch([getUser.bind({ id: 1 }), getUser.bind({ id: 2 })]);
 * ```
 *
 * Accepted by `batch`, `pipeline` and `parallel` of the `drizzle-orm/postgres/effect` driver, which run it
 * under the prepared statement's name. Created by {@link PgEffectPreparedQuery.bind}.
 */
declare class PgEffectBoundQuery<T extends PreparedQueryConfig, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends PgBoundQuery {
  static readonly [entityKind]: string;
  readonly prepared: PgEffectPreparedQuery<T, TEffectHKT>;
  constructor(prepared: PgEffectPreparedQuery<T, TEffectHKT>, placeholderValues: Record<string, unknown>);
}
type PgEffectPreparedQueryOf<TResult, TEffectHKT extends QueryEffectHKTBase> = PgEffectPreparedQuery<PreparedQueryConfig & {
  execute: TResult;
}, TEffectHKT>;
/** Builders of the Effect runtime run as Effects */
interface PgEffectRuntimeHKT<TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends QueryRuntimeHKT {
  readonly execute: QueryEffectKind<TEffectHKT, this['result']>;
  readonly prepared: PgEffectPreparedQueryOf<this['result'], TEffectHKT>;
}
interface PgEffectSession<TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase, TQueryResult extends PgQueryResultHKT = PgQueryResultHKT, TRelations extends AnyRelations = EmptyRelations> {
  execute<T>(query: SQL): QueryEffectKind<TEffectHKT, T[]>;
  arrays<T>(query: SQL): QueryEffectKind<TEffectHKT, T[]>;
  objects<T>(query: SQL): QueryEffectKind<TEffectHKT, T[]>;
}
declare abstract class PgEffectSession<TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase, TQueryResult extends PgQueryResultHKT = PgQueryResultHKT, TRelations extends AnyRelations = EmptyRelations> extends PgSession {
  static readonly [entityKind]: string;
  constructor(dialect: PgDialect);
  abstract prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', name: string | boolean, mapper?: (rows: any[]) => any, shape?: unknown): PgEffectPreparedQuery<T, TEffectHKT>;
  abstract transaction<A, E, R>(transaction: (tx: PgEffectTransaction<TEffectHKT, TQueryResult, TRelations>) => Effect.Effect<A, E, R>, config?: PgTransactionConfig): Effect.Effect<A, E | SqlError, R>;
}
declare abstract class PgEffectTransaction<TEffectHKT extends QueryEffectHKTBase, TQueryResult extends PgQueryResultHKT, TRelations extends AnyRelations = EmptyRelations> extends PgEffectDatabase<TEffectHKT, TQueryResult, TRelations> {
  protected relations: TRelations;
  protected readonly nestedIndex: number;
  static readonly [entityKind]: string;
  constructor(dialect: PgDialect, session: PgEffectSession<TEffectHKT, any, any>, relations: TRelations, nestedIndex?: number, parseRqbJson?: boolean);
  rollback(): EffectTransactionRollbackError;
  setTransaction(config: PgTransactionConfig): Effect.Effect<void, TEffectHKT["error"], TEffectHKT["context"]>;
  abstract transaction<A, E, R>(transaction: (tx: PgEffectTransaction<TEffectHKT, TQueryResult, TRelations>) => Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError, R>;
}
declare const migrate: <TEffectHKT extends QueryEffectHKTBase>(migrations: MigrationMeta[], session: PgEffectSession<TEffectHKT, PgQueryResultHKT, EmptyRelations>, config: string | MigrationConfig) => Effect.Effect<undefined, MigratorInitError | SqlError | TEffectHKT["error"], TEffectHKT["context"]>;
//#endregion
export { PgEffectBoundQuery, PgEffectPreparedQuery, PgEffectRuntimeHKT, PgEffectSession, PgEffectTransaction, migrate };