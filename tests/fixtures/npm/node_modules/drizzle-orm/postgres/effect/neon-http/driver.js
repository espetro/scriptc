import { wrongKind } from "../http/session.js";
import { codecs_exports } from "./codecs.js";
import { EffectPostgresNeonHttpSession } from "./session.js";
import { shape_exports } from "./shape.js";
import { entityKind } from "../../../entity.js";
import { jitCompatCheck } from "../../../utils.js";
import * as Effect from "effect/Effect";
import { PgDialect } from "../../../pg-core/dialect.js";
import { DefaultServices, DefaultServices as DefaultServices$1 } from "../../../effect-core/defaults.js";
import { EffectLogger } from "../../../effect-core/index.js";
import { PgEffectDatabase } from "../../../pg-core/effect/db.js";
import { DrizzlePostgresHttpClient } from "#postgres/effect/neon-http";
//#region src/postgres/effect/neon-http/driver.ts
var EffectPostgresNeonHttpDatabase = class extends PgEffectDatabase {
	static [entityKind] = "EffectPostgresNeonHttpDatabase";
	/**
	* Runs the queries in one transaction, in a single request
	*
	* A failing query fails the batch with it's `EffectDrizzleQueryError` and rolls back the entire batch
	*/
	batch(batch, options) {
		return this.session.batch(batch, options);
	}
	/**
	* Runs the queries concurrently, each as it's own request, without a transaction
	*
	* Never fails because of a failing query: each gives it's own `Result`
	*/
	parallel(batch) {
		return this.session.parallel(batch);
	}
};
/**
* Creates an EffectPostgresNeonHttpDatabase instance on top of Drizzle Postgres over Neon's SQL-over-HTTP endpoint.
*
* Requires `DrizzlePostgresHttpClient` (a Neon HTTP one), and `EffectLogger` services to be provided.
* Use `DefaultServices` to provide the default (no-op) logger implementation.
*
* HTTP holds no session: there are no interactive transactions (`db.transaction` dies), use `db.batch` for an atomic
* set of statements.
*
* @example
* ```ts
* import * as PostgresNeonHttpDrizzle from 'drizzle-orm/postgres/effect/neon-http';
*
* const db = yield* PostgresNeonHttpDrizzle.make({ relations }).pipe(
*   Effect.provide(PostgresNeonHttpDrizzle.DefaultServices),
*   Effect.provide(PostgresNeonHttpDrizzle.DrizzlePostgresHttpClient.layer({ url: Redacted.make(process.env.DATABASE_URL!) })),
* );
* ```
*/
const make = Effect.fn("PostgresNeonHttpDrizzle.make")(function* (config = {}) {
	const client = yield* DrizzlePostgresHttpClient.DrizzlePostgresHttpClient;
	if (client.kind !== "neon") return yield* Effect.die(new Error(wrongKind("neon", client.kind)));
	const logger = yield* EffectLogger;
	const codecs = config.codecs ?? codecs_exports.postgresCodecs;
	const dialect = new PgDialect({
		codecs,
		useJitMappers: jitCompatCheck(config.jit),
		shapeGenerator: (0, shape_exports.createShapeGenerator)(codecs)
	});
	const relations = config.relations ?? {};
	const db = new EffectPostgresNeonHttpDatabase(dialect, new EffectPostgresNeonHttpSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	return Object.assign(db, { $client: client });
});
/**
* Convenience function that creates an EffectPostgresNeonHttpDatabase with `DefaultServices` already provided.
*/
const makeWithDefaults = (config = {}) => make(config).pipe(Effect.provide(DefaultServices$1));
//#endregion
export { DefaultServices, EffectPostgresNeonHttpDatabase, make, makeWithDefaults };
