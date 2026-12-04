import { EffectSQLiteWasmQueryEffectHKT, EffectSQLiteWasmRunResult } from "./session.js";
import { entityKind } from "../entity.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import * as Effect from "effect/Effect";
import { DefaultServices } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { SQLiteEffectDatabase } from "../sqlite-core/effect/db.js";
import * as Context from "effect/Context";
import { SqliteClient } from "@effect/sql-sqlite-wasm/SqliteClient";
import { EffectDrizzleSQLiteConfig } from "../sqlite-core/effect/utils.js";
//#region src/effect-sqlite-wasm/driver.d.ts
declare class EffectSQLiteWasmDatabase<TRelations extends AnyRelations = EmptyRelations> extends SQLiteEffectDatabase<EffectSQLiteWasmQueryEffectHKT, EffectSQLiteWasmRunResult, TRelations> {
  static readonly [entityKind]: string;
}
/**
 * Creates an EffectSQLiteWasmDatabase instance.
 *
 * Requires `SqliteClient`, and `EffectLogger` services to be provided.
 * Use `DefaultServices` to provide the default (no-op) logger implementation.
 *
 * @example
 * ```ts
 * // With default services (no logging, no caching)
 * const db = yield* SQLiteWasmDrizzle.make({ relations }).pipe(
 *   Effect.provide(SQLiteWasmDrizzle.DefaultServices),
 * );
 *
 * // With Effect-based logging
 * const db = yield* SQLiteWasmDrizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layer),
 *   Effect.provide(SQLiteWasmDrizzle.DefaultServices),
 * );
 *
 * // With custom Drizzle logger
 * const db = yield* SQLiteWasmDrizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layerFromDrizzle(myLogger)),
 *   Effect.provide(SQLiteWasmDrizzle.DefaultServices),
 * );
 * ```
 */
declare const make: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzleSQLiteConfig<TRelations> | undefined) => Effect.Effect<EffectSQLiteWasmDatabase<TRelations> & {
  $client: Context.Service.Shape<typeof SqliteClient>;
}, never, EffectLogger | SqliteClient>;
/**
 * Convenience function that creates an EffectSQLiteWasmDatabase with `DefaultServices` already provided.
 */
declare const makeWithDefaults: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzleSQLiteConfig<TRelations>) => Effect.Effect<EffectSQLiteWasmDatabase<TRelations> & {
  $client: Context.Service.Shape<typeof SqliteClient>;
}, never, SqliteClient>;
//#endregion
export { DefaultServices, EffectSQLiteWasmDatabase, make, makeWithDefaults };