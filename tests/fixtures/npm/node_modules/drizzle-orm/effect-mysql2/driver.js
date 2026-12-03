import { effectMysql2Codecs } from "./codecs.js";
import { EffectMysql2Session } from "./session.js";
import { entityKind } from "../entity.js";
import { jitCompatCheck } from "../utils.js";
import { DrizzleError } from "../errors.js";
import { MySqlDialect } from "../mysql-core/dialect.js";
import * as Effect from "effect/Effect";
import { MysqlClient } from "@effect/sql-mysql2/MysqlClient";
import * as Redacted from "effect/Redacted";
import { DefaultServices, DefaultServices as DefaultServices$1 } from "../effect-core/defaults.js";
import { EffectLogger } from "../effect-core/index.js";
import { MySqlEffectDatabase } from "../mysql-core/effect/db.js";
//#region src/effect-mysql2/driver.ts
var EffectMysql2Database = class extends MySqlEffectDatabase {
	static [entityKind] = "EffectMysql2Database";
};
/** mysql2 options of the client's pool: `@effect/sql-mysql2` passes `poolConfig` through, or the url's query string */
const poolOptionsOf = (client) => {
	const { url, poolConfig } = client.config;
	if (url === void 0) return poolConfig ?? {};
	const options = {};
	for (const [key, value] of new URL(Redacted.value(url)).searchParams) try {
		options[key] = JSON.parse(value);
	} catch {
		options[key] = value;
	}
	return options;
};
const temporalTypes = [
	"DATE",
	"DATETIME",
	"TIMESTAMP"
];
/**
* `@effect/sql-mysql2` accepts no per-query type casts, so pool options that lose data are rejected: temporal values
* are decoded to `Date`s in the connection's time zone without `dateStrings` (shifting wall-clock times that don't exist
* in it, misreading years below 100), `decimal` values to numbers with `decimalNumbers`
*/
const assertLosslessPoolOptions = (client) => {
	const { dateStrings, decimalNumbers } = poolOptionsOf(client);
	const types = dateStrings === true ? temporalTypes : Array.isArray(dateStrings) ? dateStrings : typeof dateStrings === "string" ? [dateStrings] : [];
	if (!temporalTypes.every((type) => types.includes(type))) throw new DrizzleError({ message: "`@effect/sql-mysql2`'s client must be created with `dateStrings: true` (in `poolConfig`, or as `?dateStrings=true` in `url`): without it, temporal values are decoded to `Date`s in the connection's time zone, shifting wall-clock times that don't exist in it and misreading years below 100" });
	if (decimalNumbers === true) throw new DrizzleError({ message: "`@effect/sql-mysql2`'s client must not be created with `decimalNumbers: true`: it decodes `decimal` values to numbers, losing precision" });
};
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
const make = Effect.fn("MySqlDrizzle.make")(function* (config = {}) {
	const client = yield* MysqlClient;
	assertLosslessPoolOptions(client);
	const logger = yield* EffectLogger;
	const dialect = new MySqlDialect({
		useJitMappers: jitCompatCheck(config.jit),
		codecs: config.codecs ?? effectMysql2Codecs,
		paginationToBigint: true
	});
	const relations = config.relations ?? {};
	const db = new EffectMysql2Database(dialect, new EffectMysql2Session(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
});
/**
* Convenience function that creates an EffectMysql2Database with `DefaultServices` already provided.
*/
const makeWithDefaults = (config = {}) => make(config).pipe(Effect.provide(DefaultServices$1));
//#endregion
export { DefaultServices, EffectMysql2Database, make, makeWithDefaults };
