import { EffectPostgresHttpBatchOptions, EffectPostgresHttpQueryEffectHKT, EffectPostgresHttpQueryResultHKT, EffectPostgresHttpSettledResponse } from "./session.js";
import { entityKind } from "../../../entity.js";
import { AnyRelations, EmptyRelations } from "../../../relations.js";
import * as Effect from "effect/Effect";
import { EffectDrizzleQueryError } from "../../../effect-core/errors.js";
import { DefaultServices } from "../../../effect-core/defaults.js";
import { EffectLogger } from "../../../effect-core/index.js";
import { PgEffectDatabase } from "../../../pg-core/effect/db.js";
import { DrizzlePostgresHttpClient } from "#postgres/effect/http";
import { BatchItem, BatchResponse } from "../../../batch.js";
import { SqlError } from "effect/sql/SqlError";
import { EffectDrizzlePgConfig } from "../../../pg-core/effect/utils.js";
//#region src/postgres/effect/http/driver.d.ts
declare class EffectPostgresHttpDatabase<TRelations extends AnyRelations = EmptyRelations> extends PgEffectDatabase<EffectPostgresHttpQueryEffectHKT, EffectPostgresHttpQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  /**
   * Runs the queries in one transaction, in a single request
   *
   * A failing query fails the batch with it's `EffectDrizzleQueryError` and rolls back the entire batch
   *
   * @example
   * ```ts
   * const [inserted, users] = yield* db.batch([db.insert(users).values({ name: 'John' }).returning(), db.select().from(users)]);
   * ```
   */
  batch<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(batch: T, options?: EffectPostgresHttpBatchOptions): Effect.Effect<BatchResponse<T>, EffectDrizzleQueryError | SqlError>;
  /**
   * Pipelines the queries back-to-back in a single request, without a transaction, so each commits on it's own
   *
   * A failing query does not fail the others: each gives it's own `Result`. Fails only when the request as a whole does
   */
  pipeline<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(batch: T): Effect.Effect<EffectPostgresHttpSettledResponse<T>, SqlError>;
  /**
   * Runs the queries concurrently, each as it's own request, without a transaction
   *
   * Never fails because of a failing query: each gives it's own `Result`
   */
  parallel<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(batch: T): Effect.Effect<EffectPostgresHttpSettledResponse<T>>;
}
/**
 * Creates an EffectPostgresHttpDatabase instance on top of Drizzle Postgres over the httpostgres gateway. For Neon's
 * SQL-over-HTTP endpoint, use `drizzle-orm/postgres/effect/neon-http`.
 *
 * Requires `DrizzlePostgresHttpClient` (a gateway one), and `EffectLogger` services to be provided.
 * Use `DefaultServices` to provide the default (no-op) logger implementation.
 *
 * HTTP holds no session: there are no interactive transactions (`db.transaction` dies), use `db.batch` for an atomic
 * set of statements.
 *
 * @example
 * ```ts
 * import * as PostgresHttpDrizzle from 'drizzle-orm/postgres/effect/http';
 *
 * const db = yield* PostgresHttpDrizzle.make({ relations }).pipe(
 *   Effect.provide(PostgresHttpDrizzle.DefaultServices),
 *   Effect.provide(PostgresHttpDrizzle.DrizzlePostgresHttpClient.layer({ url: process.env.DATABASE_HTTP_URL! })),
 * );
 * ```
 */
declare const make: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzlePgConfig<TRelations> | undefined) => Effect.Effect<EffectPostgresHttpDatabase<TRelations> & {
  $client: DrizzlePostgresHttpClient.DrizzlePostgresHttpClient;
}, never, EffectLogger | DrizzlePostgresHttpClient.DrizzlePostgresHttpClient>;
/**
 * Convenience function that creates an EffectPostgresHttpDatabase with `DefaultServices` already provided.
 */
declare const makeWithDefaults: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzlePgConfig<TRelations>) => Effect.Effect<EffectPostgresHttpDatabase<TRelations> & {
  $client: DrizzlePostgresHttpClient.DrizzlePostgresHttpClient;
}, never, DrizzlePostgresHttpClient.DrizzlePostgresHttpClient>;
//#endregion
export { DefaultServices, EffectPostgresHttpDatabase, make, makeWithDefaults };