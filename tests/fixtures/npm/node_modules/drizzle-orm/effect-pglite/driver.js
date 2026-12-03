import { effectPgliteCodecs } from "./codecs.js";
import { EffectPgSession } from "./session.js";
import { entityKind } from "../entity.js";
import { jitCompatCheck } from "../utils.js";
import * as Effect from "effect/Effect";
import { PgDialect } from "../pg-core/dialect.js";
import { DefaultServices, DefaultServices as DefaultServices$1 } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { PgEffectDatabase } from "../pg-core/effect/db.js";
import { PgliteClient } from "@effect/sql-pglite/PgliteClient";
//#region src/effect-pglite/driver.ts
var EffectPgDatabase = class extends PgEffectDatabase {
	static [entityKind] = "EffectPgDatabase";
};
/**
* Creates an EffectPgDatabase instance.
*
* Requires `PgliteClient`, and `EffectLogger` services to be provided.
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
* - BC `date`s are read as `Invalid Date`s
* - Years 1 - 99 of `timestamptz` values are read as 19xx
*
* Unsupported column types (throw on non-null values):
* - `timestamp` in both modes (decoded in process-local time)
* - `timestamptz` in `string` mode (offset dropped)
*/
const make = Effect.fn("PgDrizzle.make")(function* (config = {}) {
	const client = yield* PgliteClient;
	const logger = yield* EffectLogger;
	const dialect = new PgDialect({
		useJitMappers: jitCompatCheck(config.jit),
		codecs: config.codecs ?? effectPgliteCodecs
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
