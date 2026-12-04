import { effectLibsqlCodecs } from "./codecs.js";
import { EffectLibsqlSession } from "./session.js";
import { entityKind } from "../entity.js";
import { jitCompatCheck } from "../utils.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
import * as Effect from "effect/Effect";
import { DefaultServices, DefaultServices as DefaultServices$1 } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { SQLiteEffectDatabase } from "../sqlite-core/effect/db.js";
import { LibsqlClient } from "@effect/sql-libsql/LibsqlClient";
//#region src/effect-libsql/driver.ts
var EffectLibsqlDatabase = class extends SQLiteEffectDatabase {
	static [entityKind] = "EffectLibsqlDatabase";
};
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
const make = Effect.fn("LibsqlDrizzle.make")(function* (config = {}) {
	const client = yield* LibsqlClient;
	const logger = yield* EffectLogger;
	const dialect = new SQLiteDialect({
		codecs: config.codecs ?? effectLibsqlCodecs,
		useJitMappers: jitCompatCheck(config.jit)
	});
	const relations = config.relations ?? {};
	const db = new EffectLibsqlDatabase(dialect, new EffectLibsqlSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
});
/**
* Convenience function that creates an EffectLibsqlDatabase with `DefaultServices` already provided.
*/
const makeWithDefaults = (config = {}) => make(config).pipe(Effect.provide(DefaultServices$1));
//#endregion
export { DefaultServices, EffectLibsqlDatabase, make, makeWithDefaults };
