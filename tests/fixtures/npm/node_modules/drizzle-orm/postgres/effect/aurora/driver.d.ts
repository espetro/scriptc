import { EffectPostgresAuroraQueryEffectHKT, EffectPostgresAuroraQueryResultHKT, EffectPostgresAuroraTransaction } from "./session.js";
import { entityKind } from "../../../entity.js";
import { AnyRelations, EmptyRelations } from "../../../relations.js";
import * as Effect from "effect/Effect";
import { DefaultServices } from "../../../effect-core/defaults.js";
import { EffectLogger } from "../../../effect-core/index.js";
import { PgTransactionConfig } from "../../../pg-core/session.js";
import { PgEffectDatabase } from "../../../pg-core/effect/db.js";
import { DrizzleAuroraClient } from "#postgres/effect/aurora";
import { SqlError } from "effect/sql/SqlError";
import { EffectDrizzlePgConfig } from "../../../pg-core/effect/utils.js";
//#region src/postgres/effect/aurora/driver.d.ts
declare class EffectPostgresAuroraDatabase<TRelations extends AnyRelations = EmptyRelations> extends PgEffectDatabase<EffectPostgresAuroraQueryEffectHKT, EffectPostgresAuroraQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  transaction<A, E, R>(transaction: (tx: EffectPostgresAuroraTransaction<TRelations>) => Effect.Effect<A, E, R>, config?: PgTransactionConfig): Effect.Effect<A, E | SqlError, R>;
}
/**
 * Creates an EffectPostgresAuroraDatabase instance on top of Drizzle Postgres's Aurora Data API client.
 *
 * Requires `DrizzleAuroraClient`, and `EffectLogger` services to be provided.
 * Use `DefaultServices` to provide the default (no-op) logger implementation.
 *
 * Driver quirks:
 * - `time` values are cut to milliseconds
 * - `timestamp` values with fractional seconds lose `BC`
 * - `null` elements of arrays are dropped (`[1, null, 3]` is returned as `[1, 3]`)
 *
 * Unsupported column types (throw on non-null values):
 * - `timetz`, `timestamptz` in `string` mode (converted to UTC, offset dropped)
 * - `bytea[]` (returned empty)
 *
 * @example
 * ```ts
 * import * as PostgresAuroraDrizzle from 'drizzle-orm/postgres/effect/aurora';
 *
 * const db = yield* PostgresAuroraDrizzle.make({ relations }).pipe(
 *   Effect.provide(PostgresAuroraDrizzle.DefaultServices),
 *   Effect.provide(PostgresAuroraDrizzle.DrizzleAuroraClient.layer({ resourceArn, secretArn, database })),
 * );
 * ```
 */
declare const make: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzlePgConfig<TRelations> | undefined) => Effect.Effect<EffectPostgresAuroraDatabase<TRelations> & {
  $client: DrizzleAuroraClient.DrizzleAuroraClient & import("effect/sql/SqlClient").SqlClient;
}, never, EffectLogger | DrizzleAuroraClient.DrizzleAuroraClient>;
/**
 * Convenience function that creates an EffectPostgresAuroraDatabase with `DefaultServices` already provided.
 */
declare const makeWithDefaults: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzlePgConfig<TRelations>) => Effect.Effect<EffectPostgresAuroraDatabase<TRelations> & {
  $client: DrizzleAuroraClient.DrizzleAuroraClient & import("effect/sql/SqlClient").SqlClient;
}, never, DrizzleAuroraClient.DrizzleAuroraClient>;
//#endregion
export { DefaultServices, EffectPostgresAuroraDatabase, make, makeWithDefaults };