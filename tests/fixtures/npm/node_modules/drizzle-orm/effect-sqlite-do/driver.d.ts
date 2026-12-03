import { EffectSQLiteDoQueryEffectHKT, EffectSQLiteDoRunResult } from "./session.js";
import { entityKind } from "../entity.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import * as Effect from "effect/Effect";
import { DefaultServices } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { SQLiteEffectDatabase } from "../sqlite-core/effect/db.js";
import * as Context from "effect/Context";
import { SqliteClient } from "@effect/sql-sqlite-do/SqliteClient";
import { EffectDrizzleSQLiteConfig } from "../sqlite-core/effect/utils.js";
//#region src/effect-sqlite-do/driver.d.ts
declare class EffectSQLiteDoDatabase<TRelations extends AnyRelations = EmptyRelations> extends SQLiteEffectDatabase<EffectSQLiteDoQueryEffectHKT, EffectSQLiteDoRunResult, TRelations> {
  static readonly [entityKind]: string;
}
type EffectDrizzleSQLiteDoConfig<TRelations extends AnyRelations> = Omit<EffectDrizzleSQLiteConfig<TRelations>, 'jit'>;
/**
 * Creates an EffectSQLiteDoDatabase instance.
 *
 * Requires `SqliteClient`, and `EffectLogger` services to be provided.
 * Use `DefaultServices` to provide the default (no-op) logger implementation.
 *
 * @example
 * ```ts
 * // With default services (no logging, no caching)
 * const db = yield* SQLiteDODrizzle.make({ relations }).pipe(
 *   Effect.provide(SQLiteDODrizzle.DefaultServices),
 * );
 *
 * // With Effect-based logging
 * const db = yield* SQLiteDODrizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layer),
 *   Effect.provide(SQLiteDODrizzle.DefaultServices),
 * );
 *
 * // With custom Drizzle logger
 * const db = yield* SQLiteDODrizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layerFromDrizzle(myLogger)),
 *   Effect.provide(SQLiteDODrizzle.DefaultServices),
 * );
 * ```
 *
 * Driver quirks:
 * - Integers past the safe integer range are read as numbers: `numeric` columns throw on them
 */
declare const make: <TRelations extends AnyRelations = EmptyRelations>(config: EffectDrizzleSQLiteDoConfig<TRelations>) => Effect.Effect<EffectSQLiteDoDatabase<TRelations> & {
  $client: Context.Service.Shape<typeof SqliteClient>;
}, never, EffectLogger | SqliteClient>;
/**
 * Convenience function that creates an EffectSQLiteDoDatabase with `DefaultServices` already provided.
 */
declare const makeWithDefaults: <TRelations extends AnyRelations = EmptyRelations>(config: EffectDrizzleSQLiteDoConfig<TRelations>) => Effect.Effect<EffectSQLiteDoDatabase<TRelations> & {
  $client: Context.Service.Shape<typeof SqliteClient>;
}, never, SqliteClient>;
//#endregion
export { DefaultServices, EffectDrizzleSQLiteDoConfig, EffectSQLiteDoDatabase, make, makeWithDefaults };