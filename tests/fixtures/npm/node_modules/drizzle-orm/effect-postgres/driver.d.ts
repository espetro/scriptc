import { EffectPgQueryEffectHKT, EffectPgQueryResultHKT } from "./session.js";
import { entityKind } from "../entity.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import * as Effect from "effect/Effect";
import { DefaultServices } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { PgEffectDatabase } from "../pg-core/effect/db.js";
import * as Context from "effect/Context";
import { PgClient } from "@effect/sql-pg/PgClient";
import { EffectDrizzlePgConfig } from "../pg-core/effect/utils.js";
//#region src/effect-postgres/driver.d.ts
declare class EffectPgDatabase<TRelations extends AnyRelations = EmptyRelations> extends PgEffectDatabase<EffectPgQueryEffectHKT, EffectPgQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
}
/**
 * Creates an EffectPgDatabase instance.
 *
 * Requires `PgClient`, and `EffectLogger` services to be provided.
 * Use `DefaultServices` to provide the default (no-op) logger implementation.
 *
 * @example
 * ```ts
 * // With default services (no logging, no caching)
 * const db = yield* PgDrizzle.make({ relations }).pipe(
 *   Effect.provide(PgDrizzle.DefaultServices),
 * );
 *
 * // With Effect-based logging
 * const db = yield* PgDrizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layer),
 *   Effect.provide(PgDrizzle.DefaultServices),
 * );
 *
 * // With custom Drizzle logger
 * const db = yield* PgDrizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layerFromDrizzle(myLogger)),
 *   Effect.provide(PgDrizzle.DefaultServices),
 * );
 * ```
 *
 * Driver quirks:
 * - `timestamp` in `string` mode loses microseconds
 * - The driver itself fails on `point`, `line`, `bit`, `interval[]` and multidimensional arrays
 *
 * Unsupported column types (throw on non-null values):
 * - `timestamptz` in `string` mode (offset dropped)
 * - `macaddr`, `macaddr8`, `enum[]`, `geometry`, `vector`, `halfvec`, `sparsevec` (binary format decoded as corrupted text)
 */
declare const make: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzlePgConfig<TRelations> | undefined) => Effect.Effect<EffectPgDatabase<TRelations> & {
  $client: Context.Service.Shape<typeof PgClient>;
}, never, EffectLogger | PgClient>;
/**
 * Convenience function that creates an EffectPgDatabase with `DefaultServices` already provided.
 */
declare const makeWithDefaults: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzlePgConfig<TRelations>) => Effect.Effect<EffectPgDatabase<TRelations> & {
  $client: Context.Service.Shape<typeof PgClient>;
}, never, PgClient>;
//#endregion
export { DefaultServices, EffectPgDatabase, make, makeWithDefaults };