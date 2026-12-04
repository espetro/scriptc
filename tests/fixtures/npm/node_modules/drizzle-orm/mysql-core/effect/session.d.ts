import { MySqlDialect } from "../dialect.js";
import { MySqlBasePreparedQuery, MySqlPreparedQueryConfig, MySqlQueryResultHKT, MySqlRuntimeHKT, MySqlSession } from "../session.js";
import { MySqlEffectDatabase } from "./db.js";
import { entityKind } from "../../entity.js";
import { Query, SQL } from "../../sql/sql.js";
import { MigrationConfig, MigrationMeta } from "../../migrator.js";
import { AnyRelations, EmptyRelations } from "../../relations.js";
import { QueryEffectHKTBase, QueryEffectKind } from "../../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
import { EffectTransactionRollbackError, MigratorInitError } from "../../effect-core/errors.js";
import { SqlError } from "effect/sql/SqlError";
import { EffectLoggerShape } from "../../effect-core/logger.js";
//#region src/mysql-core/effect/session.d.ts
type MySqlEffectPreparedQueryOf<TResult, TRow, TEffectHKT extends QueryEffectHKTBase> = MySqlEffectPreparedQuery<MySqlPreparedQueryConfig & {
  execute: TResult;
  iterator: TRow;
}, TEffectHKT>;
/** Builders of the Effect runtime run as Effects */
interface MySqlEffectRuntimeHKT<TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends MySqlRuntimeHKT {
  readonly execute: QueryEffectKind<TEffectHKT, this['result']>;
  readonly prepared: MySqlEffectPreparedQueryOf<this['result'], this['row'], TEffectHKT>;
}
interface MySqlEffectPreparedQuery<T extends MySqlPreparedQueryConfig, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> {
  execute(placeholderValues?: Record<string, unknown>): QueryEffectKind<TEffectHKT, T['execute']>;
}
declare class MySqlEffectPreparedQuery<T extends MySqlPreparedQueryConfig, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends MySqlBasePreparedQuery {
  static readonly [entityKind]: string;
  constructor(executor: (params?: unknown[]) => Effect.Effect<unknown, unknown, unknown>, query: Query, mapper: ((rows: any[]) => any) | undefined, mode: 'arrays' | 'objects' | 'raw', logger: EffectLoggerShape, paramsInErrors: boolean | undefined);
}
interface MySqlEffectSession<TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase, TQueryResult extends MySqlQueryResultHKT = MySqlQueryResultHKT, TRelations extends AnyRelations = EmptyRelations> {
  execute<T>(query: SQL): QueryEffectKind<TEffectHKT, T>;
  arrays<T>(query: SQL): QueryEffectKind<TEffectHKT, T[]>;
  objects<T>(query: SQL): QueryEffectKind<TEffectHKT, T[]>;
}
declare abstract class MySqlEffectSession<TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase, TQueryResult extends MySqlQueryResultHKT = MySqlQueryResultHKT, TRelations extends AnyRelations = EmptyRelations> extends MySqlSession {
  static readonly [entityKind]: string;
  constructor(dialect: MySqlDialect);
  abstract prepareQuery<T extends MySqlPreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw', mapper?: (rows: any) => any): MySqlEffectPreparedQuery<T, TEffectHKT>;
  abstract transaction<A, E, R>(transaction: (tx: MySqlEffectTransaction<TEffectHKT, TQueryResult, TRelations>) => Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError, R>;
}
declare abstract class MySqlEffectTransaction<TEffectHKT extends QueryEffectHKTBase, TQueryResult extends MySqlQueryResultHKT, TRelations extends AnyRelations = EmptyRelations> extends MySqlEffectDatabase<TEffectHKT, TQueryResult, TRelations> {
  protected relations: TRelations;
  protected readonly nestedIndex: number;
  static readonly [entityKind]: string;
  constructor(dialect: MySqlDialect, session: MySqlEffectSession<TEffectHKT, any, any>, relations: TRelations, nestedIndex?: number);
  rollback(): EffectTransactionRollbackError;
  /** Nested transactions (aka savepoints) only work with InnoDB engine. */
  abstract transaction<A, E, R>(transaction: (tx: MySqlEffectTransaction<TEffectHKT, TQueryResult, TRelations>) => Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError, R>;
}
declare const migrate: <TEffectHKT extends QueryEffectHKTBase>(migrations: MigrationMeta[], session: MySqlEffectSession<TEffectHKT, MySqlQueryResultHKT, EmptyRelations>, config: Omit<MigrationConfig, "migrationsSchema">) => Effect.Effect<undefined, MigratorInitError | SqlError | TEffectHKT["error"], TEffectHKT["context"]>;
//#endregion
export { MySqlEffectPreparedQuery, MySqlEffectRuntimeHKT, MySqlEffectSession, MySqlEffectTransaction, migrate };