import { EffectSQLiteBunQueryEffectHKT, EffectSQLiteBunRunResult } from "./session.js";
import { entityKind } from "../entity.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import * as Effect from "effect/Effect";
import { DefaultServices } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { SQLiteEffectDatabase } from "../sqlite-core/effect/db.js";
import { SqliteClient } from "@effect/sql-sqlite-bun/SqliteClient";
import * as Context from "effect/Context";
import { EffectDrizzleSQLiteConfig } from "../sqlite-core/effect/utils.js";
//#region src/effect-sqlite-bun/driver.d.ts
declare class EffectSQLiteBunDatabase<TRelations extends AnyRelations = EmptyRelations> extends SQLiteEffectDatabase<EffectSQLiteBunQueryEffectHKT, EffectSQLiteBunRunResult, TRelations> {
  static readonly [entityKind]: string;
}
/**
 * Creates an EffectSQLiteBunDatabase instance.
 *
 * Requires `SqliteClient`, and `EffectLogger` services to be provided.
 * Use `DefaultServices` to provide the default (no-op) logger implementation.
 *
 * @example
 * ```ts
 * // With default services (no logging, no caching)
 * const db = yield* SQLiteBunDrizzle.make({ relations }).pipe(
 *   Effect.provide(SQLiteBunDrizzle.DefaultServices),
 * );
 *
 * // With Effect-based logging
 * const db = yield* SQLiteBunDrizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layer),
 *   Effect.provide(SQLiteBunDrizzle.DefaultServices),
 * );
 *
 * // With custom Drizzle logger
 * const db = yield* SQLiteBunDrizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layerFromDrizzle(myLogger)),
 *   Effect.provide(SQLiteBunDrizzle.DefaultServices),
 * );
 * ```
 */
declare const make: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzleSQLiteConfig<TRelations> | undefined) => Effect.Effect<EffectSQLiteBunDatabase<TRelations> & {
  $client: Context.Service.Shape<typeof SqliteClient>;
}, never, EffectLogger | SqliteClient>;
/**
 * Convenience function that creates an EffectSQLiteBunDatabase with `DefaultServices` already provided.
 */
declare const makeWithDefaults: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzleSQLiteConfig<TRelations>) => Effect.Effect<EffectSQLiteBunDatabase<TRelations> & {
  $client: Context.Service.Shape<typeof SqliteClient>;
}, never, SqliteClient>;
//#endregion
export { DefaultServices, EffectSQLiteBunDatabase, make, makeWithDefaults };