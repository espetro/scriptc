import { codecs_exports } from "./codecs.js";
import { EffectPostgresAuroraSession } from "./session.js";
import { shape_exports } from "./shape.js";
import { entityKind } from "../../../entity.js";
import { jitCompatCheck } from "../../../utils.js";
import * as Effect from "effect/Effect";
import { DefaultServices, DefaultServices as DefaultServices$1 } from "../../../effect-core/defaults.js";
import { EffectLogger } from "../../../effect-core/index.js";
import { PgEffectDatabase } from "../../../pg-core/effect/db.js";
import { DrizzleAuroraClient } from "#postgres/effect/aurora";
import { PostgresAuroraDialect } from "../../aurora/dialect.js";
//#region src/postgres/effect/aurora/driver.ts
var EffectPostgresAuroraDatabase = class extends PgEffectDatabase {
	static [entityKind] = "EffectPostgresAuroraDatabase";
	transaction(transaction, config) {
		return this.session.transaction(transaction, config);
	}
};
/**
* Creates an EffectPostgresAuroraDatabase instance on top of Drizzle Postgres's Aurora Data API client.
*
* Requires `DrizzleAuroraClient`, and `EffectLogger` services to be provided.
* Use `DefaultServices` to provide the default (no-op) logger implementation.
*
* Driver quirks:
* - `time` values are cut to milliseconds
* - `timestamp` values with fractional seconds lose `BC`
* - `null` elements of arrays are dropped (`[1, null, 3]` is returned as `[1, 3]`)
*
* Unsupported column types (throw on non-null values):
* - `timetz`, `timestamptz` in `string` mode (converted to UTC, offset dropped)
* - `bytea[]` (returned empty)
*
* @example
* ```ts
* import * as PostgresAuroraDrizzle from 'drizzle-orm/postgres/effect/aurora';
*
* const db = yield* PostgresAuroraDrizzle.make({ relations }).pipe(
*   Effect.provide(PostgresAuroraDrizzle.DefaultServices),
*   Effect.provide(PostgresAuroraDrizzle.DrizzleAuroraClient.layer({ resourceArn, secretArn, database })),
* );
* ```
*/
const make = Effect.fn("PostgresAuroraDrizzle.make")(function* (config = {}) {
	const client = yield* DrizzleAuroraClient.DrizzleAuroraClient;
	const logger = yield* EffectLogger;
	const codecs = config.codecs ?? codecs_exports.postgresAuroraCodecs;
	const dialect = new PostgresAuroraDialect({
		codecs,
		useJitMappers: jitCompatCheck(config.jit),
		shapeGenerator: (0, shape_exports.createShapeGenerator)(codecs)
	});
	const relations = config.relations ?? {};
	const db = new EffectPostgresAuroraDatabase(dialect, new EffectPostgresAuroraSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	return Object.assign(db, { $client: client });
});
/**
* Convenience function that creates an EffectPostgresAuroraDatabase with `DefaultServices` already provided.
*/
const makeWithDefaults = (config = {}) => make(config).pipe(Effect.provide(DefaultServices$1));
//#endregion
export { DefaultServices, EffectPostgresAuroraDatabase, make, makeWithDefaults };
