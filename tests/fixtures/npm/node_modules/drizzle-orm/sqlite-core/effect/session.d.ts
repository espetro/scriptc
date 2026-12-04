import { SQLiteEffectDatabase } from "./db.js";
import { entityKind } from "../../entity.js";
import { Query, SQL } from "../../sql/sql.js";
import { SQLiteDialect } from "../dialect.js";
import { MigrationConfig, MigrationMeta } from "../../migrator.js";
import { AnyRelations, EmptyRelations } from "../../relations.js";
import { QueryEffectHKTBase, QueryEffectKind } from "../../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
import { EffectTransactionRollbackError, MigratorInitError } from "../../effect-core/errors.js";
import { PreparedQueryConfig, SQLiteExecuteMethod, SQLitePreparedQuery, SQLiteSession } from "../session.js";
import { SqlError } from "effect/sql/SqlError";
import { EffectLoggerShape } from "../../effect-core/logger.js";
//#region src/sqlite-core/effect/session.d.ts
type SQLiteEffectQueryExecutors = Record<Exclude<SQLiteExecuteMethod, 'values'>, (params: unknown[]) => Effect.Effect<any, unknown, unknown>>;
interface SQLiteEffectPreparedQuery<T extends PreparedQueryConfig, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> {
  run(placeholderValues?: Record<string, unknown>): QueryEffectKind<TEffectHKT, T['run']>;
  all(placeholderValues?: Record<string, unknown>): QueryEffectKind<TEffectHKT, T['all']>;
  get(placeholderValues?: Record<string, unknown>): QueryEffectKind<TEffectHKT, T['get']>;
  values(placeholderValues?: Record<string, unknown>): QueryEffectKind<TEffectHKT, T['values']>;
  execute(placeholderValues?: Record<string, unknown>): QueryEffectKind<TEffectHKT, T['execute']>;
}
declare class SQLiteEffectPreparedQuery<T extends PreparedQueryConfig, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends SQLitePreparedQuery {
  static readonly [entityKind]: string;
  constructor(executeMethod: SQLiteExecuteMethod | undefined, executors: SQLiteEffectQueryExecutors, query: Query, mapper: ((rows: any[]) => any) | undefined, mode: 'arrays' | 'objects' | 'raw', logger: EffectLoggerShape, paramsInErrors: boolean | undefined);
}
interface SQLiteEffectSession<TRunResult, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase, TRelations extends AnyRelations = EmptyRelations> {
  run(query: SQL): QueryEffectKind<TEffectHKT, TRunResult>;
  objects<T = unknown>(query: SQL): QueryEffectKind<TEffectHKT, T[]>;
  object<T = unknown>(query: SQL): QueryEffectKind<TEffectHKT, T>;
  arrays<T extends any[] = unknown[]>(query: SQL): QueryEffectKind<TEffectHKT, T[]>;
  array<T extends any[] = unknown[]>(query: SQL): QueryEffectKind<TEffectHKT, T>;
}
declare abstract class SQLiteEffectSession<TRunResult, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase, TRelations extends AnyRelations = EmptyRelations> extends SQLiteSession<TRunResult, TRelations> {
  static readonly [entityKind]: string;
  readonly dialect: SQLiteDialect;
  constructor(dialect: SQLiteDialect);
  abstract prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw', prepare: boolean, executeMethod?: SQLiteExecuteMethod, mapper?: (rows: any[]) => any): SQLiteEffectPreparedQuery<T, TEffectHKT>;
  abstract transaction<A, E, R>(transaction: (tx: SQLiteEffectTransaction<TEffectHKT, TRunResult, TRelations>) => Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError, R>;
}
declare abstract class SQLiteEffectTransaction<TEffectHKT extends QueryEffectHKTBase, TRunResult, TRelations extends AnyRelations = EmptyRelations> extends SQLiteEffectDatabase<TEffectHKT, TRunResult, TRelations> {
  protected readonly nestedIndex: number;
  static readonly [entityKind]: string;
  constructor(dialect: SQLiteDialect, session: SQLiteEffectSession<any, TEffectHKT, any>, relations: TRelations, nestedIndex?: number, forbidJsonb?: boolean);
  rollback(): EffectTransactionRollbackError;
}
declare const migrate: <TEffectHKT extends QueryEffectHKTBase>(migrations: MigrationMeta[], session: SQLiteEffectSession<any, TEffectHKT, EmptyRelations>, config?: string | Omit<MigrationConfig, "migrationsFolder"> | undefined) => Effect.Effect<undefined, MigratorInitError | TEffectHKT["error"] | SqlError, TEffectHKT["context"]>;
//#endregion
export { SQLiteEffectPreparedQuery, SQLiteEffectQueryExecutors, SQLiteEffectSession, SQLiteEffectTransaction, migrate };