import { EffectPostgresHttpBatchOptions, EffectPostgresHttpPreparedQuery, EffectPostgresHttpQueryEffectHKT, EffectPostgresHttpQueryResultHKT, EffectPostgresHttpSessionOptions, EffectPostgresHttpSettledResponse } from "../http/session.js";
import { entityKind } from "../../../entity.js";
import { Query } from "../../../sql/sql.js";
import { AnyRelations } from "../../../relations.js";
import * as Effect from "effect/Effect";
import { EffectDrizzleQueryError } from "../../../effect-core/errors.js";
import { PgDialect } from "../../../pg-core/dialect.js";
import { PgTransactionConfig, PreparedQueryConfig } from "../../../pg-core/session.js";
import { ShapeSpec } from "#postgres";
import * as Result from "effect/Result";
import { PgEffectSession, PgEffectTransaction } from "../../../pg-core/effect/session.js";
import { DrizzlePostgresHttpClient } from "#postgres/effect/neon-http";
import { BatchItem } from "../../../batch.js";
import { SqlError } from "effect/sql/SqlError";
//#region src/postgres/effect/neon-http/session.d.ts
declare class EffectPostgresNeonHttpSession<TRelations extends AnyRelations> extends PgEffectSession<EffectPostgresHttpQueryEffectHKT, EffectPostgresHttpQueryResultHKT, TRelations> {
  private client;
  protected relations: TRelations;
  private options;
  static readonly [entityKind]: string;
  constructor(client: DrizzlePostgresHttpClient.DrizzlePostgresHttpClient, dialect: PgDialect, relations: TRelations, options: EffectPostgresHttpSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', _name: string | boolean, mapper?: (rows: any[]) => any, shape?: ShapeSpec): EffectPostgresHttpPreparedQuery<T, EffectPostgresHttpQueryEffectHKT>;
  /** Atomic: runs all queries in one transaction, in a single request */
  batch(queries: readonly BatchItem<'pg'>[], options?: EffectPostgresHttpBatchOptions): Effect.Effect<unknown[], EffectDrizzleQueryError | SqlError>;
  private runBatch;
  /**
   * Non-atomic: sends every query as it's own concurrent request, each in it's own autocommit
   *
   * A failing query does not fail the others: each gives it's own `Result`, in input order
   */
  parallel(queries: readonly BatchItem<'pg'>[]): Effect.Effect<Result.Result<unknown, EffectDrizzleQueryError>[]>;
  /** Runs one statement of `parallel` as a request of it's own */
  private runStatement;
  /** What a statement of `batch`, `pipeline` or `parallel` gives for the client's result of it */
  private mapResult;
  private queryError;
  transaction<A, E, R>(_transaction: (tx: PgEffectTransaction<EffectPostgresHttpQueryEffectHKT, EffectPostgresHttpQueryResultHKT, TRelations>) => Effect.Effect<A, E, R>, _config?: PgTransactionConfig): Effect.Effect<A, E | SqlError, R>;
}
//#endregion
export { type EffectPostgresHttpBatchOptions, EffectPostgresHttpPreparedQuery, type EffectPostgresHttpQueryEffectHKT, type EffectPostgresHttpQueryResultHKT, type EffectPostgresHttpSessionOptions, type EffectPostgresHttpSettledResponse, EffectPostgresNeonHttpSession };