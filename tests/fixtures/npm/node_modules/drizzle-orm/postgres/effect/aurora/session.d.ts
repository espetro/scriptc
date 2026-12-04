import { entityKind } from "../../../entity.js";
import { Query } from "../../../sql/sql.js";
import { AnyRelations } from "../../../relations.js";
import { QueryEffectHKTBase } from "../../../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
import { EffectDrizzleQueryError } from "../../../effect-core/errors.js";
import { PgDialect } from "../../../pg-core/dialect.js";
import { PgTransactionConfig, PreparedQueryConfig } from "../../../pg-core/session.js";
import { ShapeSpec } from "#postgres";
import { PgEffectPreparedQuery, PgEffectSession, PgEffectTransaction } from "../../../pg-core/effect/session.js";
import { DrizzleAuroraClient } from "#postgres/effect/aurora";
import { SqlError } from "effect/sql/SqlError";
import { EffectLoggerShape } from "../../../effect-core/logger.js";
import { PostgresAuroraQueryResultHKT as EffectPostgresAuroraQueryResultHKT } from "../../aurora/session.js";
//#region src/postgres/effect/aurora/session.d.ts
interface EffectPostgresAuroraQueryEffectHKT extends QueryEffectHKTBase {
  readonly error: EffectDrizzleQueryError;
  readonly context: never;
}
interface EffectPostgresAuroraSessionOptions {
  logger: EffectLoggerShape;
  paramsInErrors?: boolean;
}
declare class EffectPostgresAuroraSession<TRelations extends AnyRelations> extends PgEffectSession<EffectPostgresAuroraQueryEffectHKT, EffectPostgresAuroraQueryResultHKT, TRelations> {
  private client;
  protected relations: TRelations;
  private options;
  static readonly [entityKind]: string;
  constructor(client: DrizzleAuroraClient.DrizzleAuroraClient, dialect: PgDialect, relations: TRelations, options: EffectPostgresAuroraSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', _name: string | boolean, mapper?: (rows: any[]) => any, shape?: ShapeSpec): PgEffectPreparedQuery<T, EffectPostgresAuroraQueryEffectHKT>;
  transaction<A, E, R>(transaction: (tx: EffectPostgresAuroraTransaction<TRelations>) => Effect.Effect<A, E, R>, config?: PgTransactionConfig): Effect.Effect<A, E | SqlError, R>;
}
declare class EffectPostgresAuroraTransaction<TRelations extends AnyRelations> extends PgEffectTransaction<EffectPostgresAuroraQueryEffectHKT, EffectPostgresAuroraQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  transaction<A, E, R>(transaction: (tx: PgEffectTransaction<EffectPostgresAuroraQueryEffectHKT, EffectPostgresAuroraQueryResultHKT, TRelations>) => Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError, R>;
}
//#endregion
export { EffectPostgresAuroraQueryEffectHKT, type EffectPostgresAuroraQueryResultHKT, EffectPostgresAuroraSession, EffectPostgresAuroraSessionOptions, EffectPostgresAuroraTransaction };