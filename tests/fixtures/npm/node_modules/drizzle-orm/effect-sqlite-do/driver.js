import { effectSQLiteDoCodecs } from "./codecs.js";
import { EffectSQLiteDOSession } from "./session.js";
import { entityKind } from "../entity.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
import * as Effect from "effect/Effect";
import { DefaultServices, DefaultServices as DefaultServices$1 } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { SQLiteEffectDatabase } from "../sqlite-core/effect/db.js";
import { SqliteClient } from "@effect/sql-sqlite-do/SqliteClient";
//#region src/effect-sqlite-do/driver.ts
var EffectSQLiteDoDatabase = class extends SQLiteEffectDatabase {
	static [entityKind] = "EffectSQLiteDoDatabase";
};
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
const make = Effect.fn("SQLiteDODrizzle.make")(function* (config) {
	const client = yield* SqliteClient;
	const logger = yield* EffectLogger;
	const dialect = new SQLiteDialect({ codecs: config.codecs ?? effectSQLiteDoCodecs });
	const relations = config.relations ?? {};
	const db = new EffectSQLiteDoDatabase(dialect, new EffectSQLiteDOSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
});
/**
* Convenience function that creates an EffectSQLiteDoDatabase with `DefaultServices` already provided.
*/
const makeWithDefaults = (config) => make(config).pipe(Effect.provide(DefaultServices$1));
//#endregion
export { DefaultServices, EffectSQLiteDoDatabase, make, makeWithDefaults };
