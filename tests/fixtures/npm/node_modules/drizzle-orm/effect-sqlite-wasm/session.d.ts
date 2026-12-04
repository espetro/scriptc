import { entityKind } from "../entity.js";
import { Query } from "../sql/sql.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
import { AnyRelations } from "../relations.js";
import { QueryEffectHKTBase } from "../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
import { EffectDrizzleQueryError } from "../effect-core/errors.js";
import { PreparedQueryConfig, SQLiteExecuteMethod } from "../sqlite-core/session.js";
import { SQLiteEffectPreparedQuery, SQLiteEffectSession, SQLiteEffectTransaction } from "../sqlite-core/effect/session.js";
import { SqliteClient } from "@effect/sql-sqlite-wasm/SqliteClient";
import { SqlError } from "effect/sql/SqlError";
import { EffectLoggerShape } from "../effect-core/logger.js";
//#region src/effect-sqlite-wasm/session.d.ts
interface EffectSQLiteWasmQueryEffectHKT extends QueryEffectHKTBase {
  readonly error: EffectDrizzleQueryError;
  readonly context: never;
}
type EffectSQLiteWasmRunResult = readonly Record<string, unknown>[];
interface EffectSQLiteWasmSessionOptions {
  logger: EffectLoggerShape;
  paramsInErrors?: boolean;
}
declare class EffectSQLiteWasmSession<TRelations extends AnyRelations> extends SQLiteEffectSession<EffectSQLiteWasmRunResult, EffectSQLiteWasmQueryEffectHKT, TRelations> {
  private client;
  protected relations: TRelations;
  private options;
  static readonly [entityKind]: string;
  constructor(client: SqliteClient, dialect: SQLiteDialect, relations: TRelations, options: EffectSQLiteWasmSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw', _prepare: boolean, executeMethod?: SQLiteExecuteMethod, mapper?: (rows: any[]) => any): SQLiteEffectPreparedQuery<T, EffectSQLiteWasmQueryEffectHKT>;
  transaction<A, E, R>(transaction: (tx: EffectSQLiteWasmTransaction<TRelations>) => Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError, R>;
}
declare class EffectSQLiteWasmTransaction<TRelations extends AnyRelations> extends SQLiteEffectTransaction<EffectSQLiteWasmQueryEffectHKT, EffectSQLiteWasmRunResult, TRelations> {
  static readonly [entityKind]: string;
  transaction<A, E, R>(transaction: (tx: SQLiteEffectTransaction<EffectSQLiteWasmQueryEffectHKT, EffectSQLiteWasmRunResult, TRelations>) => Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError, R>;
}
//#endregion
export { EffectSQLiteWasmQueryEffectHKT, EffectSQLiteWasmRunResult, EffectSQLiteWasmSession, EffectSQLiteWasmSessionOptions, EffectSQLiteWasmTransaction };