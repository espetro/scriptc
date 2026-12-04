import { entityKind } from "../entity.js";
import { Query } from "../sql/sql.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
import { AnyRelations } from "../relations.js";
import { QueryEffectHKTBase } from "../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
import { EffectDrizzleQueryError } from "../effect-core/errors.js";
import { PreparedQueryConfig, SQLiteExecuteMethod } from "../sqlite-core/session.js";
import { SQLiteEffectPreparedQuery, SQLiteEffectSession, SQLiteEffectTransaction } from "../sqlite-core/effect/session.js";
import { SqliteClient } from "@effect/sql-sqlite-bun/SqliteClient";
import { SqlError } from "effect/sql/SqlError";
import { EffectLoggerShape } from "../effect-core/logger.js";
//#region src/effect-sqlite-bun/session.d.ts
interface EffectSQLiteBunQueryEffectHKT extends QueryEffectHKTBase {
  readonly error: EffectDrizzleQueryError;
  readonly context: never;
}
type EffectSQLiteBunRunResult = readonly Record<string, unknown>[];
interface EffectSQLiteBunSessionOptions {
  logger: EffectLoggerShape;
  paramsInErrors?: boolean;
}
declare class EffectSQLiteBunSession<TRelations extends AnyRelations> extends SQLiteEffectSession<EffectSQLiteBunRunResult, EffectSQLiteBunQueryEffectHKT, TRelations> {
  private client;
  protected relations: TRelations;
  private options;
  static readonly [entityKind]: string;
  constructor(client: SqliteClient, dialect: SQLiteDialect, relations: TRelations, options: EffectSQLiteBunSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw', _prepare: boolean, executeMethod?: SQLiteExecuteMethod, mapper?: (rows: any[]) => any): SQLiteEffectPreparedQuery<T, EffectSQLiteBunQueryEffectHKT>;
  transaction<A, E, R>(transaction: (tx: EffectSQLiteBunTransaction<TRelations>) => Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError, R>;
}
declare class EffectSQLiteBunTransaction<TRelations extends AnyRelations> extends SQLiteEffectTransaction<EffectSQLiteBunQueryEffectHKT, EffectSQLiteBunRunResult, TRelations> {
  static readonly [entityKind]: string;
  transaction<A, E, R>(transaction: (tx: SQLiteEffectTransaction<EffectSQLiteBunQueryEffectHKT, EffectSQLiteBunRunResult, TRelations>) => Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError, R>;
}
//#endregion
export { EffectSQLiteBunQueryEffectHKT, EffectSQLiteBunRunResult, EffectSQLiteBunSession, EffectSQLiteBunSessionOptions, EffectSQLiteBunTransaction };