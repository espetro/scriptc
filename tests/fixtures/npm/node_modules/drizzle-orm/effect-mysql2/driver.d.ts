import { EffectMysql2QueryEffectHKT, EffectMysql2QueryResultHKT } from "./session.js";
import { entityKind } from "../entity.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import * as Effect from "effect/Effect";
import { MysqlClient } from "@effect/sql-mysql2/MysqlClient";
import { DefaultServices } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { MySqlEffectDatabase } from "../mysql-core/effect/db.js";
import * as Context from "effect/Context";
import { EffectDrizzleMySqlConfig } from "../mysql-core/effect/utils.js";
//#region src/effect-mysql2/driver.d.ts
declare class EffectMysql2Database<TRelations extends AnyRelations = EmptyRelations> extends MySqlEffectDatabase<EffectMysql2QueryEffectHKT, EffectMysql2QueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
}
/**
 * Creates an EffectMysql2Database instance.
 *
 * Requires `MysqlClient`, and `EffectLogger` services to be provided.
 * Use `DefaultServices` to provide the default (no-op) logger implementation.
 *
 * @example
 * ```ts
 * // With default services (no logging, no caching)
 * const db = yield* MySqlDrizzle.make({ relations }).pipe(
 *   Effect.provide(MySqlDrizzle.DefaultServices),
 * );
 *
 * // With Effect-based logging
 * const db = yield* MySqlDrizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layer),
 *   Effect.provide(MySqlDrizzle.DefaultServices),
 * );
 *
 * // With custom Drizzle logger
 * const db = yield* MySqlDrizzle.make({ relations }).pipe(
 *   Effect.provide(EffectLogger.layerFromDrizzle(myLogger)),
 *   Effect.provide(MySqlDrizzle.DefaultServices),
 * );
 * ```
 *
 * Requirements:
 * - The client's pool must be created with `dateStrings: true` and without `decimalNumbers: true`, throws otherwise
 *
 * Driver quirks:
 * - `time` and `string`-mode `datetime`, `timestamp` lose trailing zeros of fractional seconds
 */
declare const make: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzleMySqlConfig<TRelations> | undefined) => Effect.Effect<EffectMysql2Database<TRelations> & {
  $client: Context.Service.Shape<typeof MysqlClient>;
}, never, MysqlClient | EffectLogger>;
/**
 * Convenience function that creates an EffectMysql2Database with `DefaultServices` already provided.
 */
declare const makeWithDefaults: <TRelations extends AnyRelations = EmptyRelations>(config?: EffectDrizzleMySqlConfig<TRelations>) => Effect.Effect<EffectMysql2Database<TRelations> & {
  $client: Context.Service.Shape<typeof MysqlClient>;
}, never, MysqlClient>;
//#endregion
export { DefaultServices, EffectMysql2Database, make, makeWithDefaults };