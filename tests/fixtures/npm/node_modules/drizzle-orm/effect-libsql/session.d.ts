import { entityKind } from "../entity.js";
import { Query } from "../sql/sql.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
import { AnyRelations } from "../relations.js";
import { QueryEffectHKTBase } from "../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
import { EffectDrizzleQueryError } from "../effect-core/errors.js";
import { PreparedQueryConfig, SQLiteExecuteMethod } from "../sqlite-core/session.js";
import { SQLiteEffectPreparedQuery, SQLiteEffectSession, SQLiteEffectTransaction } from "../sqlite-core/effect/session.js";
import { LibsqlClient } from "@effect/sql-libsql/LibsqlClient";
import { ResultSet } from "@libsql/client";
import { SqlError } from "effect/sql/SqlError";
import { EffectLoggerShape } from "../effect-core/logger.js";
//#region src/effect-libsql/session.d.ts
interface EffectLibsqlQueryEffectHKT extends QueryEffectHKTBase {
  readonly error: EffectDrizzleQueryError;
  readonly context: never;
}
type EffectLibsqlRunResult = ResultSet;
interface EffectLibsqlSessionOptions {
  logger: EffectLoggerShape;
  paramsInErrors?: boolean;
}
declare class EffectLibsqlSession<TRelations extends AnyRelations> extends SQLiteEffectSession<EffectLibsqlRunResult, EffectLibsqlQueryEffectHKT, TRelations> {
  private client;
  protected relations: TRelations;
  private options;
  static readonly [entityKind]: string;
  constructor(client: LibsqlClient, dialect: SQLiteDialect, relations: TRelations, options: EffectLibsqlSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw', _prepare: boolean, executeMethod?: SQLiteExecuteMethod, mapper?: (rows: any[]) => any): SQLiteEffectPreparedQuery<T, EffectLibsqlQueryEffectHKT>;
  transaction<A, E, R>(transaction: (tx: EffectLibsqlTransaction<TRelations>) => Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError, R>;
}
declare class EffectLibsqlTransaction<TRelations extends AnyRelations> extends SQLiteEffectTransaction<EffectLibsqlQueryEffectHKT, EffectLibsqlRunResult, TRelations> {
  static readonly [entityKind]: string;
  transaction<A, E, R>(transaction: (tx: SQLiteEffectTransaction<EffectLibsqlQueryEffectHKT, EffectLibsqlRunResult, TRelations>) => Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError, R>;
}
//#endregion
export { EffectLibsqlQueryEffectHKT, EffectLibsqlRunResult, EffectLibsqlSession, EffectLibsqlSessionOptions, EffectLibsqlTransaction };