import { entityKind } from "../entity.js";
import { Query } from "../sql/sql.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
import { AnyRelations } from "../relations.js";
import { QueryEffectHKTBase } from "../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
import { EffectDrizzleQueryError } from "../effect-core/errors.js";
import { PreparedQueryConfig, SQLiteExecuteMethod } from "../sqlite-core/session.js";
import { SqliteClient } from "@effect/sql-sqlite-node/SqliteClient";
import { SQLiteEffectPreparedQuery, SQLiteEffectSession, SQLiteEffectTransaction } from "../sqlite-core/effect/session.js";
import { StatementResultingChanges } from "node:sqlite";
import { SqlError } from "effect/sql/SqlError";
import { EffectLoggerShape } from "../effect-core/logger.js";
//#region src/effect-sqlite-node/session.d.ts
interface EffectSQLiteNodeQueryEffectHKT extends QueryEffectHKTBase {
  readonly error: EffectDrizzleQueryError;
  readonly context: never;
}
type EffectSQLiteNodeRunResult = StatementResultingChanges;
interface EffectSQLiteNodeSessionOptions {
  logger: EffectLoggerShape;
  paramsInErrors?: boolean;
}
declare class EffectSQLiteNodeSession<TRelations extends AnyRelations> extends SQLiteEffectSession<EffectSQLiteNodeRunResult, EffectSQLiteNodeQueryEffectHKT, TRelations> {
  private client;
  protected relations: TRelations;
  private options;
  static readonly [entityKind]: string;
  constructor(client: SqliteClient, dialect: SQLiteDialect, relations: TRelations, options: EffectSQLiteNodeSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw', _prepare: boolean, executeMethod?: SQLiteExecuteMethod, mapper?: (rows: any[]) => any): SQLiteEffectPreparedQuery<T, EffectSQLiteNodeQueryEffectHKT>;
  transaction<A, E, R>(transaction: (tx: EffectSQLiteNodeTransaction<TRelations>) => Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError, R>;
}
declare class EffectSQLiteNodeTransaction<TRelations extends AnyRelations> extends SQLiteEffectTransaction<EffectSQLiteNodeQueryEffectHKT, EffectSQLiteNodeRunResult, TRelations> {
  static readonly [entityKind]: string;
  transaction<A, E, R>(transaction: (tx: SQLiteEffectTransaction<EffectSQLiteNodeQueryEffectHKT, EffectSQLiteNodeRunResult, TRelations>) => Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError, R>;
}
//#endregion
export { EffectSQLiteNodeQueryEffectHKT, EffectSQLiteNodeRunResult, EffectSQLiteNodeSession, EffectSQLiteNodeSessionOptions, EffectSQLiteNodeTransaction };