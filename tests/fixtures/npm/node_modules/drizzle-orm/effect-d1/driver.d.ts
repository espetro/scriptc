import { EffectSQLiteD1QueryEffectHKT, EffectSQLiteD1RunResult } from "./session.js";
import { entityKind } from "../entity.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import * as Effect from "effect/Effect";
import { DefaultServices } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { SQLiteEffectDatabase } from "../sqlite-core/effect/db.js";
import * as Context from "effect/Context";
import { D1Client } from "@effect/sql-d1/D1Client";
import { EffectDrizzleSQLiteConfig } from "../sqlite-core/effect/utils.js";
//#region src/effect-d1/driver.d.ts
type EffectDrizzleSQLiteD1Config<TRelations extends AnyRelations> = Omit<EffectDrizzleSQLiteConfig<TRelations>, 'jit'>;
declare class EffectSQLiteD1Database<TRelations extends AnyRelations = EmptyRelations> extends SQLiteEffectDatabase<EffectSQLiteD1QueryEffectHKT, EffectSQLiteD1RunResult, TRelations> {
  static readonly [entityKind]: string;
}
/**
 * Creates an EffectSQLiteD1Database instance.
 *
 * Requires `D1Client`, and `EffectLogger` services to be provided.
 * Use `DefaultServices` to provide the default (no-op) logger implementation.
 *
 * @example
 * ```ts
 * // With default services (no logging, no caching)
 * const db = yield* SQLiteD1Drizzle.make({ relations }).pipe(
 *   Effect.provide(SQLiteD1Drizzle.DefaultServices),
 * );
 *
 * // With Effect-based logging
 * const db = yield* SQLiteD1Drizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layer),
 *   Effect.provide(SQLiteD1Drizzle.DefaultServices),
 * );
 *
 * // With custom Drizzle logger
 * const db = yield* SQLiteD1Drizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layerFromDrizzle(myLogger)),
 *   Effect.provide(SQLiteD1Drizzle.DefaultServices),
 * );
 * ```
 *
 * Driver quirks:
 * - Integers past the safe integer range are read as numbers: `numeric` columns throw on them
 */
declare const make: <TRelations extends AnyRelations = EmptyRelations>(config: EffectDrizzleSQLiteD1Config<TRelations>) => Effect.Effect<EffectSQLiteD1Database<TRelations> & {
  $client: Context.Service.Shape<typeof D1Client>;
}, never, EffectLogger | D1Client>;
/**
 * Convenience function that creates an EffectSQLiteD1Database with `DefaultServices` already provided.
 */
declare const makeWithDefaults: <TRelations extends AnyRelations = EmptyRelations>(config: EffectDrizzleSQLiteD1Config<TRelations>) => Effect.Effect<EffectSQLiteD1Database<TRelations> & {
  $client: Context.Service.Shape<typeof D1Client>;
}, never, D1Client>;
//#endregion
export { DefaultServices, EffectDrizzleSQLiteD1Config, EffectSQLiteD1Database, make, makeWithDefaults };