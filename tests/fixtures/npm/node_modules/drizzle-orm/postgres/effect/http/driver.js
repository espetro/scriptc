import { codecs_exports } from "./codecs.js";
import { EffectPostgresHttpSession, wrongKind } from "./session.js";
import { shape_exports } from "./shape.js";
import { entityKind } from "../../../entity.js";
import { jitCompatCheck } from "../../../utils.js";
import * as Effect from "effect/Effect";
import { PgDialect } from "../../../pg-core/dialect.js";
import { DefaultServices, DefaultServices as DefaultServices$1 } from "../../../effect-core/defaults.js";
import { EffectLogger } from "../../../effect-core/index.js";
import { PgEffectDatabase } from "../../../pg-core/effect/db.js";
import { DrizzlePostgresHttpClient } from "#postgres/effect/http";
//#region src/postgres/effect/http/driver.ts
var EffectPostgresHttpDatabase = class extends PgEffectDatabase {
	static [entityKind] = "EffectPostgresHttpDatabase";
	/**
	* Runs the queries in one transaction, in a single request
	*
	* A failing query fails the batch with it's `EffectDrizzleQueryError` and rolls back the entire batch
	*
	* @example
	* ```ts
	* const [inserted, users] = yield* db.batch([db.insert(users).values({ name: 'John' }).returning(), db.select().from(users)]);
	* ```
	*/
	batch(batch, options) {
		return this.session.batch(batch, options);
	}
	/**
	* Pipelines the queries back-to-back in a single request, without a transaction, so each commits on it's own
	*
	* A failing query does not fail the others: each gives it's own `Result`. Fails only when the request as a whole does
	*/
	pipeline(batch) {
		return this.session.pipeline(batch);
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
* Creates an EffectPostgresHttpDatabase instance on top of Drizzle Postgres over the httpostgres gateway. For Neon's
* SQL-over-HTTP endpoint, use `drizzle-orm/postgres/effect/neon-http`.
*
* Requires `DrizzlePostgresHttpClient` (a gateway one), and `EffectLogger` services to be provided.
* Use `DefaultServices` to provide the default (no-op) logger implementation.
*
* HTTP holds no session: there are no interactive transactions (`db.transaction` dies), use `db.batch` for an atomic
* set of statements.
*
* @example
* ```ts
* import * as PostgresHttpDrizzle from 'drizzle-orm/postgres/effect/http';
*
* const db = yield* PostgresHttpDrizzle.make({ relations }).pipe(
*   Effect.provide(PostgresHttpDrizzle.DefaultServices),
*   Effect.provide(PostgresHttpDrizzle.DrizzlePostgresHttpClient.layer({ url: process.env.DATABASE_HTTP_URL! })),
* );
* ```
*/
const make = Effect.fn("PostgresHttpDrizzle.make")(function* (config = {}) {
	const client = yield* DrizzlePostgresHttpClient.DrizzlePostgresHttpClient;
	if (client.kind !== "gateway") return yield* Effect.die(new Error(wrongKind("gateway", client.kind)));
	const logger = yield* EffectLogger;
	const codecs = config.codecs ?? codecs_exports.postgresCodecs;
	const dialect = new PgDialect({
		codecs,
		useJitMappers: jitCompatCheck(config.jit),
		shapeGenerator: (0, shape_exports.createShapeGenerator)(codecs)
	});
	const relations = config.relations ?? {};
	const db = new EffectPostgresHttpDatabase(dialect, new EffectPostgresHttpSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	return Object.assign(db, { $client: client });
});
/**
* Convenience function that creates an EffectPostgresHttpDatabase with `DefaultServices` already provided.
*/
const makeWithDefaults = (config = {}) => make(config).pipe(Effect.provide(DefaultServices$1));
//#endregion
export { DefaultServices, EffectPostgresHttpDatabase, make, makeWithDefaults };
