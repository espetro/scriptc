import { EffectSQLiteNodeQueryEffectHKT, EffectSQLiteNodeRunResult } from "./session.js";
import { entityKind } from "../entity.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import * as Effect from "effect/Effect";
import { DefaultServices } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { SqliteClient } from "@effect/sql-sqlite-node/SqliteClient";
import { SQLiteEffectDatabase } from "../sqlite-core/effect/db.js";
import * as Context from "effect/Context";
import { EffectDrizzleSQLiteConfig } from "../sqlite-core/effect/utils.js";
//#region src/effect-sqlite-node/driver.d.ts
declare class EffectSQLiteNodeDatabase<TRelations extends AnyRelations = EmptyRelations> extends SQLiteEffectDatabase<EffectSQLiteNodeQueryEffectHKT, EffectSQLiteNodeRunResult, TRelations> {
  static readonly [entityKind]: string;
}
/**
 * Creates an EffectSQLiteNodeDatabase instance.
 *
 * Requires `SqliteClient`, and `EffectLogger` services to be provided.
 * Use `DefaultServices` to provide the default (no-op) logger implementation.
 *
 * @example
 * ```ts
 * // With default services (no logging, no caching)
 * const db = yield* SQLiteNodeDrizzle.make({ relations }).pipe(
 *   Effect.provide(SQLiteNodeDrizzle.DefaultServices),
 * );
 *
 * // With Effect-based logging
 * const db = yield* SQLiteNodeDrizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layer),
 *   Effect.provide(SQLiteNodeDrizzle.DefaultServices),
 * );
 *
 * // With custom Drizzle logger
 * const db = yield* SQLiteNodeDrizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layerFromDrizzle(myLogger)),
 *   Effect.provide(SQLiteNodeDrizzle.DefaultServices),
 * );
 * ```
 */
declare const make: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzleSQLiteConfig<TRelations> | undefined) => Effect.Effect<EffectSQLiteNodeDatabase<TRelations> & {
  $client: Context.Service.Shape<typeof SqliteClient>;
}, never, EffectLogger | SqliteClient>;
/**
 * Convenience function that creates an EffectSQLiteNodeDatabase with `DefaultServices` already provided.
 */
declare const makeWithDefaults: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzleSQLiteConfig<TRelations>) => Effect.Effect<EffectSQLiteNodeDatabase<TRelations> & {
  $client: Context.Service.Shape<typeof SqliteClient>;
}, never, SqliteClient>;
//#endregion
export { DefaultServices, EffectSQLiteNodeDatabase, make, makeWithDefaults };