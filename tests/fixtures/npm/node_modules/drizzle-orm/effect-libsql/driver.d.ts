import { EffectLibsqlQueryEffectHKT, EffectLibsqlRunResult } from "./session.js";
import { entityKind } from "../entity.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import * as Effect from "effect/Effect";
import { DefaultServices } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { SQLiteEffectDatabase } from "../sqlite-core/effect/db.js";
import * as Context from "effect/Context";
import { LibsqlClient } from "@effect/sql-libsql/LibsqlClient";
import { EffectDrizzleSQLiteConfig } from "../sqlite-core/effect/utils.js";
//#region src/effect-libsql/driver.d.ts
declare class EffectLibsqlDatabase<TRelations extends AnyRelations = EmptyRelations> extends SQLiteEffectDatabase<EffectLibsqlQueryEffectHKT, EffectLibsqlRunResult, TRelations> {
  static readonly [entityKind]: string;
}
/**
 * Creates an EffectLibsqlDatabase instance.
 *
 * Requires `LibsqlClient`, and `EffectLogger` services to be provided.
 * Use `DefaultServices` to provide the default (no-op) logger implementation.
 *
 * @example
 * ```ts
 * // With default services (no logging, no caching)
 * const db = yield* LibsqlDrizzle.make({ relations }).pipe(
 *   Effect.provide(LibsqlDrizzle.DefaultServices),
 * );
 *
 * // With Effect-based logging
 * const db = yield* LibsqlDrizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layer),
 *   Effect.provide(LibsqlDrizzle.DefaultServices),
 * );
 *
 * // With custom Drizzle logger
 * const db = yield* LibsqlDrizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layerFromDrizzle(myLogger)),
 *   Effect.provide(LibsqlDrizzle.DefaultServices),
 * );
 * ```
 *
 * Driver quirks:
 * - With `intMode: 'number'` (the default), the client throws on integers past the safe integer range
 */
declare const make: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzleSQLiteConfig<TRelations> | undefined) => Effect.Effect<EffectLibsqlDatabase<TRelations> & {
  $client: Context.Service.Shape<typeof LibsqlClient>;
}, never, EffectLogger | LibsqlClient>;
/**
 * Convenience function that creates an EffectLibsqlDatabase with `DefaultServices` already provided.
 */
declare const makeWithDefaults: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzleSQLiteConfig<TRelations>) => Effect.Effect<EffectLibsqlDatabase<TRelations> & {
  $client: Context.Service.Shape<typeof LibsqlClient>;
}, never, LibsqlClient>;
//#endregion
export { DefaultServices, EffectLibsqlDatabase, make, makeWithDefaults };