import { EffectPostgresHttpBatchOptions, EffectPostgresHttpQueryEffectHKT, EffectPostgresHttpQueryResultHKT, EffectPostgresHttpSettledResponse } from "../http/session.js";
import "./session.js";
import { entityKind } from "../../../entity.js";
import { AnyRelations, EmptyRelations } from "../../../relations.js";
import * as Effect from "effect/Effect";
import { EffectDrizzleQueryError } from "../../../effect-core/errors.js";
import { DefaultServices } from "../../../effect-core/defaults.js";
import { EffectLogger } from "../../../effect-core/index.js";
import { PgEffectDatabase } from "../../../pg-core/effect/db.js";
import { DrizzlePostgresHttpClient } from "#postgres/effect/neon-http";
import { BatchItem, BatchResponse } from "../../../batch.js";
import { SqlError } from "effect/sql/SqlError";
import { EffectDrizzlePgConfig } from "../../../pg-core/effect/utils.js";
//#region src/postgres/effect/neon-http/driver.d.ts
declare class EffectPostgresNeonHttpDatabase<TRelations extends AnyRelations = EmptyRelations> extends PgEffectDatabase<EffectPostgresHttpQueryEffectHKT, EffectPostgresHttpQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  /**
   * Runs the queries in one transaction, in a single request
   *
   * A failing query fails the batch with it's `EffectDrizzleQueryError` and rolls back the entire batch
   */
  batch<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(batch: T, options?: EffectPostgresHttpBatchOptions): Effect.Effect<BatchResponse<T>, EffectDrizzleQueryError | SqlError>;
  /**
   * Runs the queries concurrently, each as it's own request, without a transaction
   *
   * Never fails because of a failing query: each gives it's own `Result`
   */
  parallel<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(batch: T): Effect.Effect<EffectPostgresHttpSettledResponse<T>>;
}
/**
 * Creates an EffectPostgresNeonHttpDatabase instance on top of Drizzle Postgres over Neon's SQL-over-HTTP endpoint.
 *
 * Requires `DrizzlePostgresHttpClient` (a Neon HTTP one), and `EffectLogger` services to be provided.
 * Use `DefaultServices` to provide the default (no-op) logger implementation.
 *
 * HTTP holds no session: there are no interactive transactions (`db.transaction` dies), use `db.batch` for an atomic
 * set of statements.
 *
 * @example
 * ```ts
 * import * as PostgresNeonHttpDrizzle from 'drizzle-orm/postgres/effect/neon-http';
 *
 * const db = yield* PostgresNeonHttpDrizzle.make({ relations }).pipe(
 *   Effect.provide(PostgresNeonHttpDrizzle.DefaultServices),
 *   Effect.provide(PostgresNeonHttpDrizzle.DrizzlePostgresHttpClient.layer({ url: Redacted.make(process.env.DATABASE_URL!) })),
 * );
 * ```
 */
declare const make: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzlePgConfig<TRelations> | undefined) => Effect.Effect<EffectPostgresNeonHttpDatabase<TRelations> & {
  $client: DrizzlePostgresHttpClient.DrizzlePostgresHttpClient;
}, never, EffectLogger | DrizzlePostgresHttpClient.DrizzlePostgresHttpClient>;
/**
 * Convenience function that creates an EffectPostgresNeonHttpDatabase with `DefaultServices` already provided.
 */
declare const makeWithDefaults: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzlePgConfig<TRelations>) => Effect.Effect<EffectPostgresNeonHttpDatabase<TRelations> & {
  $client: DrizzlePostgresHttpClient.DrizzlePostgresHttpClient;
}, never, DrizzlePostgresHttpClient.DrizzlePostgresHttpClient>;
//#endregion
export { DefaultServices, EffectPostgresNeonHttpDatabase, make, makeWithDefaults };