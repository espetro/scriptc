import { effectSQLiteBunCodecs } from "./codecs.js";
import { EffectSQLiteBunSession } from "./session.js";
import { entityKind } from "../entity.js";
import { jitCompatCheck } from "../utils.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
import * as Effect from "effect/Effect";
import { DefaultServices, DefaultServices as DefaultServices$1 } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { SQLiteEffectDatabase } from "../sqlite-core/effect/db.js";
import { SqliteClient } from "@effect/sql-sqlite-bun/SqliteClient";
//#region src/effect-sqlite-bun/driver.ts
var EffectSQLiteBunDatabase = class extends SQLiteEffectDatabase {
	static [entityKind] = "EffectSQLiteBunDatabase";
};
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
const make = Effect.fn("SQLiteBunDrizzle.make")(function* (config = {}) {
	const client = yield* SqliteClient;
	const logger = yield* EffectLogger;
	const dialect = new SQLiteDialect({
		codecs: config.codecs ?? effectSQLiteBunCodecs,
		useJitMappers: jitCompatCheck(config.jit)
	});
	const relations = config.relations ?? {};
	const db = new EffectSQLiteBunDatabase(dialect, new EffectSQLiteBunSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
});
/**
* Convenience function that creates an EffectSQLiteBunDatabase with `DefaultServices` already provided.
*/
const makeWithDefaults = (config = {}) => make(config).pipe(Effect.provide(DefaultServices$1));
//#endregion
export { DefaultServices, EffectSQLiteBunDatabase, make, makeWithDefaults };
