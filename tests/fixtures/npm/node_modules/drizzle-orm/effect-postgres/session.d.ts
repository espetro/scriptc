import { entityKind } from "../entity.js";
import { Simplify } from "../utils.js";
import { Query } from "../sql/sql.js";
import { AnyRelations } from "../relations.js";
import { QueryEffectHKTBase } from "../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
import { EffectDrizzleQueryError } from "../effect-core/errors.js";
import { PgDialect } from "../pg-core/dialect.js";
import { PgQueryResultHKT, PgRawRow, PgTransactionConfig, PreparedQueryConfig } from "../pg-core/session.js";
import { PgEffectPreparedQuery, PgEffectSession, PgEffectTransaction } from "../pg-core/effect/session.js";
import { PgClient } from "@effect/sql-pg/PgClient";
import { SqlError } from "effect/sql/SqlError";
import { EffectLoggerShape } from "../effect-core/logger.js";
import { Result } from "@effect/sql-pg/PgConnection";
//#region src/effect-postgres/session.d.ts
interface EffectPgQueryEffectHKT extends QueryEffectHKTBase {
  readonly error: EffectDrizzleQueryError;
  readonly context: never;
}
type EffectPgQueryResult<TRow> = Simplify<Omit<Result, 'rows'> & {
  readonly rows: [TRow] extends [never] ? readonly [] : ReadonlyArray<TRow>;
}>;
interface EffectPgQueryResultHKT extends PgQueryResultHKT {
  type: EffectPgQueryResult<PgRawRow<this['row']>>;
}
interface EffectPgSessionOptions {
  logger: EffectLoggerShape;
  paramsInErrors?: boolean;
}
declare class EffectPgSession<TQueryResult extends PgQueryResultHKT, TRelations extends AnyRelations> extends PgEffectSession<EffectPgQueryEffectHKT, TQueryResult, TRelations> {
  private client;
  protected relations: TRelations;
  private options;
  static readonly [entityKind]: string;
  constructor(client: PgClient, dialect: PgDialect, relations: TRelations, options: EffectPgSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', _name: string | boolean, mapper?: (rows: any[]) => any): PgEffectPreparedQuery<T, EffectPgQueryEffectHKT>;
  transaction<A, E, R>(transaction: (tx: EffectPgTransaction<TQueryResult, TRelations>) => Effect.Effect<A, E, R>, config?: PgTransactionConfig): Effect.Effect<A, E | SqlError, R>;
}
declare class EffectPgTransaction<TQueryResult extends PgQueryResultHKT, TRelations extends AnyRelations> extends PgEffectTransaction<EffectPgQueryEffectHKT, TQueryResult, TRelations> {
  static readonly [entityKind]: string;
  transaction<A, E, R>(transaction: (tx: PgEffectTransaction<EffectPgQueryEffectHKT, TQueryResult, TRelations>) => Effect.Effect<A, E, R>): Effect.Effect<A, SqlError | E, R>;
}
//#endregion
export { EffectPgQueryEffectHKT, EffectPgQueryResult, EffectPgQueryResultHKT, EffectPgSession, EffectPgSessionOptions, EffectPgTransaction };