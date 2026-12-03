import { effectSQLiteNodeCodecs } from "./codecs.js";
import { EffectSQLiteNodeSession } from "./session.js";
import { entityKind } from "../entity.js";
import { jitCompatCheck } from "../utils.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
import * as Effect from "effect/Effect";
import { DefaultServices, DefaultServices as DefaultServices$1 } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { SqliteClient } from "@effect/sql-sqlite-node/SqliteClient";
import { SQLiteEffectDatabase } from "../sqlite-core/effect/db.js";
//#region src/effect-sqlite-node/driver.ts
var EffectSQLiteNodeDatabase = class extends SQLiteEffectDatabase {
	static [entityKind] = "EffectSQLiteNodeDatabase";
};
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
const make = Effect.fn("SQLiteNodeDrizzle.make")(function* (config = {}) {
	const client = yield* SqliteClient;
	const logger = yield* EffectLogger;
	const dialect = new SQLiteDialect({
		codecs: config.codecs ?? effectSQLiteNodeCodecs,
		useJitMappers: jitCompatCheck(config.jit)
	});
	const relations = config.relations ?? {};
	const db = new EffectSQLiteNodeDatabase(dialect, new EffectSQLiteNodeSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
});
/**
* Convenience function that creates an EffectSQLiteNodeDatabase with `DefaultServices` already provided.
*/
const makeWithDefaults = (config = {}) => make(config).pipe(Effect.provide(DefaultServices$1));
//#endregion
export { DefaultServices, EffectSQLiteNodeDatabase, make, makeWithDefaults };
