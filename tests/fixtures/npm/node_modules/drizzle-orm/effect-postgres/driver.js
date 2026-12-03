import { effectPgCodecs } from "./codecs.js";
import { EffectPgSession } from "./session.js";
import { entityKind } from "../entity.js";
import { jitCompatCheck } from "../utils.js";
import * as Effect from "effect/Effect";
import { PgDialect } from "../pg-core/dialect.js";
import { DefaultServices, DefaultServices as DefaultServices$1 } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { PgEffectDatabase } from "../pg-core/effect/db.js";
import { PgClient } from "@effect/sql-pg/PgClient";
//#region src/effect-postgres/driver.ts
var EffectPgDatabase = class extends PgEffectDatabase {
	static [entityKind] = "EffectPgDatabase";
};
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
const make = Effect.fn("PgDrizzle.make")(function* (config = {}) {
	const client = yield* PgClient;
	const logger = yield* EffectLogger;
	const dialect = new PgDialect({
		useJitMappers: jitCompatCheck(config.jit),
		codecs: config.codecs ?? effectPgCodecs
	});
	const relations = config.relations ?? {};
	const db = new EffectPgDatabase(dialect, new EffectPgSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
});
/**
* Convenience function that creates an EffectPgDatabase with `DefaultServices` already provided.
*/
const makeWithDefaults = (config = {}) => make(config).pipe(Effect.provide(DefaultServices$1));
//#endregion
export { DefaultServices, EffectPgDatabase, make, makeWithDefaults };
