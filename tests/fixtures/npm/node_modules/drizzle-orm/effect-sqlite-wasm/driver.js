import { effectSQLiteWasmCodecs } from "./codecs.js";
import { EffectSQLiteWasmSession } from "./session.js";
import { entityKind } from "../entity.js";
import { jitCompatCheck } from "../utils.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
import * as Effect from "effect/Effect";
import { DefaultServices, DefaultServices as DefaultServices$1 } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { SQLiteEffectDatabase } from "../sqlite-core/effect/db.js";
import { SqliteClient } from "@effect/sql-sqlite-wasm/SqliteClient";
//#region src/effect-sqlite-wasm/driver.ts
var EffectSQLiteWasmDatabase = class extends SQLiteEffectDatabase {
	static [entityKind] = "EffectSQLiteWasmDatabase";
};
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
const make = Effect.fn("SQLiteWasmDrizzle.make")(function* (config = {}) {
	const client = yield* SqliteClient;
	const logger = yield* EffectLogger;
	const dialect = new SQLiteDialect({
		codecs: config.codecs ?? effectSQLiteWasmCodecs,
		useJitMappers: jitCompatCheck(config.jit)
	});
	const relations = config.relations ?? {};
	const db = new EffectSQLiteWasmDatabase(dialect, new EffectSQLiteWasmSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
});
/**
* Convenience function that creates an EffectSQLiteWasmDatabase with `DefaultServices` already provided.
*/
const makeWithDefaults = (config = {}) => make(config).pipe(Effect.provide(DefaultServices$1));
//#endregion
export { DefaultServices, EffectSQLiteWasmDatabase, make, makeWithDefaults };
