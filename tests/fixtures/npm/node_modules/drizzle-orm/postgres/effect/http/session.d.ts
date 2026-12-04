import { entityKind } from "../../../entity.js";
import { Query } from "../../../sql/sql.js";
import { AnyRelations } from "../../../relations.js";
import { QueryEffectHKTBase } from "../../../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
import { EffectDrizzleQueryError } from "../../../effect-core/errors.js";
import { PgDialect } from "../../../pg-core/dialect.js";
import { PgTransactionConfig, PreparedQueryConfig } from "../../../pg-core/session.js";
import { ShapeSpec } from "#postgres";
import * as Result from "effect/Result";
import { PgEffectPreparedQuery, PgEffectSession, PgEffectTransaction } from "../../../pg-core/effect/session.js";
import { DrizzlePostgresHttpClient } from "#postgres/effect/http";
import { BatchItem } from "../../../batch.js";
import { SqlError } from "effect/sql/SqlError";
import { EffectLoggerShape } from "../../../effect-core/logger.js";
import { PostgresHttpQueryResultHKT as EffectPostgresHttpQueryResultHKT } from "../../http/session.js";
//#region src/postgres/effect/http/session.d.ts
/** The response of `pipeline` and `parallel`: one `Result` per query, in input order */
type EffectPostgresHttpSettledResponse<T extends BatchItem[] | readonly BatchItem[]> = { [K in keyof T]: Result.Result<T[K]['_']['result'], EffectDrizzleQueryError>; };
interface EffectPostgresHttpQueryEffectHKT extends QueryEffectHKTBase {
  readonly error: EffectDrizzleQueryError;
  readonly context: never;
}
/** Transaction settings of `batch`: `snapshot` needs `isolation: 'repeatable read' | 'serializable'` */
type EffectPostgresHttpBatchOptions = NonNullable<Parameters<DrizzlePostgresHttpClient.DrizzlePostgresHttpClient['batch']>[1]>;
interface EffectPostgresHttpSessionOptions {
  logger: EffectLoggerShape;
  paramsInErrors?: boolean;
}
declare class EffectPostgresHttpPreparedQuery<T extends PreparedQueryConfig, TEffectHKT extends QueryEffectHKTBase = EffectPostgresHttpQueryEffectHKT> extends PgEffectPreparedQuery<T, TEffectHKT> {
  /** The shape the client decodes the rows with, kept for the statements of `batch`, `pipeline` and `parallel` */
  readonly shape: ShapeSpec | undefined;
  static readonly [entityKind]: string;
  constructor(executor: (params?: unknown[]) => Effect.Effect<unknown, unknown, unknown>, query: Query, mapper: ((rows: any[]) => any) | undefined, mode: 'arrays' | 'objects' | 'raw' | 'call', logger: EffectLoggerShape,
  /** The shape the client decodes the rows with, kept for the statements of `batch`, `pipeline` and `parallel` */
  shape: ShapeSpec | undefined, paramsInErrors: boolean | undefined);
}
declare class EffectPostgresHttpSession<TRelations extends AnyRelations> extends PgEffectSession<EffectPostgresHttpQueryEffectHKT, EffectPostgresHttpQueryResultHKT, TRelations> {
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
   * Non-atomic: pipelines all queries in a single request, each in it's own autocommit
   *
   * A failing query does not fail the others: each gives it's own `Result`, in input order
   */
  pipeline(queries: readonly BatchItem<'pg'>[]): Effect.Effect<Result.Result<unknown, EffectDrizzleQueryError>[], SqlError>;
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
export { EffectPostgresHttpBatchOptions, EffectPostgresHttpPreparedQuery, EffectPostgresHttpQueryEffectHKT, type EffectPostgresHttpQueryResultHKT, EffectPostgresHttpSession, EffectPostgresHttpSessionOptions, EffectPostgresHttpSettledResponse };