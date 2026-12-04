import { entityKind } from "../../../entity.js";
import * as Effect from "effect/Effect";
import { EffectDrizzleQueryError, MigratorInitError } from "../../../effect-core/errors.js";
import { runEffectProgram } from "../../../runtime/effect.js";
import * as Cause from "effect/Cause";
import { migrate } from "../../../up-migrations/pg-program.js";
import * as Result from "effect/Result";
import { PgEffectPreparedQuery, PgEffectSession } from "../../../pg-core/effect/session.js";
import { buildHttpMulti } from "../../http/utils.js";
//#region src/postgres/effect/http/session.ts
var EffectPostgresHttpPreparedQuery = class extends PgEffectPreparedQuery {
	shape;
	static [entityKind] = "EffectPostgresHttpPreparedQuery";
	constructor(executor, query, mapper, mode, logger, shape, paramsInErrors) {
		super(executor, query, mapper, mode, logger, paramsInErrors);
		this.shape = shape;
	}
};
const kindLabel = {
	gateway: "gateway",
	neon: "Neon HTTP"
};
const kindEntry = {
	gateway: "drizzle-orm/postgres/effect/http",
	neon: "drizzle-orm/postgres/effect/neon-http"
};
/**
* The defect of a database given the other kind of HTTP client: both kinds are provided as one service
*
* @internal
*/
const wrongKind = (expected, actual) => `\`${kindEntry[expected]}\` needs a ${kindLabel[expected]} \`DrizzlePostgresHttpClient\`, but got a ${kindLabel[actual]} one: use \`${kindEntry[actual]}\` for it`;
const noTransactions = "No interactive transactions support in postgres HTTP drivers. Use `db.batch(...)` for an atomic set of statements, or a wire-protocol driver (`drizzle-orm/postgres/effect` over `DrizzlePostgresClient`) for interactive transactions";
/** The index of the statement a failed `batch` request names in it's error, when the backend reports one */
const failedQueryIndex = (error) => {
	const seen = /* @__PURE__ */ new Set();
	let e = error;
	while (e && typeof e === "object" && !seen.has(e)) {
		seen.add(e);
		if (typeof e.failedQueryIndex === "number") return e.failedQueryIndex;
		e = e.reason ?? e.cause;
	}
};
var EffectPostgresHttpSession = class extends PgEffectSession {
	client;
	relations;
	options;
	static [entityKind] = "EffectPostgresHttpSession";
	constructor(client, dialect, relations, options) {
		super(dialect);
		this.client = client;
		this.relations = relations;
		this.options = options;
	}
	prepareQuery(query, mode, _name, mapper, shape) {
		const executor = (params) => {
			const result = mode === "arrays" ? this.client.query(query.sql, params ?? [], {
				mode: "array",
				shape
			}) : this.client.query(query.sql, params ?? [], {
				mode: "object",
				shape
			});
			if (mode === "raw") return result;
			return Effect.map(result, (r) => r.rows);
		};
		return new EffectPostgresHttpPreparedQuery(executor, query, mapper, mode, this.options.logger, shape, this.options.paramsInErrors);
	}
	/** Atomic: runs all queries in one transaction, in a single request */
	batch(queries, options) {
		return Effect.suspend(() => this.runBatch(queries, options));
	}
	runBatch(queries, options) {
		const { prepared, built } = buildHttpMulti(queries);
		return this.client.batch(built, options).pipe(Effect.catch((e) => {
			const index = failedQueryIndex(e);
			const query = index === void 0 ? void 0 : prepared[index];
			return Effect.fail(query ? this.queryError(query, e) : e);
		}), Effect.flatMap((results) => Effect.forEach(results, (result, i) => this.mapResult(prepared[i], result))));
	}
	/**
	* Non-atomic: pipelines all queries in a single request, each in it's own autocommit
	*
	* A failing query does not fail the others: each gives it's own `Result`, in input order
	*/
	pipeline(queries) {
		return Effect.suspend(() => {
			const { prepared, built } = buildHttpMulti(queries);
			return Effect.flatMap(this.client.pipeline(built), (outcomes) => Effect.forEach(outcomes, (outcome, i) => Result.isSuccess(outcome) ? Effect.result(this.mapResult(prepared[i], outcome.success)) : Effect.succeed(Result.fail(this.queryError(prepared[i], outcome.failure)))));
		});
	}
	/**
	* Non-atomic: sends every query as it's own concurrent request, each in it's own autocommit
	*
	* A failing query does not fail the others: each gives it's own `Result`, in input order
	*/
	parallel(queries) {
		return Effect.suspend(() => Effect.forEach(buildHttpMulti(queries).prepared, (prepared) => Effect.result(this.runStatement(prepared)), { concurrency: "unbounded" }));
	}
	/** Runs one statement of `parallel` as a request of it's own */
	runStatement(prepared) {
		const { sql, params } = prepared.getQuery();
		const { shape } = prepared;
		return (prepared.mode === "arrays" ? this.client.query(sql, params, {
			mode: "array",
			shape
		}) : this.client.query(sql, params, {
			mode: "object",
			shape
		})).pipe(Effect.mapError((e) => this.queryError(prepared, e)), Effect.flatMap((r) => this.mapResult(prepared, r)));
	}
	/** What a statement of `batch`, `pipeline` or `parallel` gives for the client's result of it */
	mapResult(prepared, result) {
		const { mapper, mode } = prepared;
		if (!mapper) return Effect.succeed(mode === "raw" ? result : result.rows);
		return Effect.try({
			try: () => mapper(result.rows),
			catch: (e) => this.queryError(prepared, e)
		});
	}
	queryError(prepared, cause) {
		const { sql, params } = prepared.getQuery();
		return new EffectDrizzleQueryError({
			query: sql,
			params: this.options.paramsInErrors ? params : void 0,
			cause: Cause.fail(cause)
		});
	}
	transaction(_transaction, _config) {
		return Effect.die(/* @__PURE__ */ new Error(noTransactions));
	}
	/**
	* The migrator's atomic step: HTTP has no interactive transactions, so the statements run as one batch
	*
	* @internal
	*/
	atomically(statements) {
		return Effect.suspend(() => this.runBatch(statements.map((statement) => this.prepareQuery(this.dialect.sqlToQuery(statement), "raw", false, void 0))));
	}
};
/**
* The migrator of both HTTP databases, gateway and Neon. HTTP has no interactive transactions: the statements of a
* migration apply atomically as one batch
*
* @internal
*/
const migrateHttp = Effect.fn("migrate")(function* (migrations, session, config) {
	const initFailure = yield* runEffectProgram(() => migrate(migrations, {
		execute: (query) => session.execute(query),
		objects: (query) => session.objects(query),
		atomically: (statements) => session.atomically(statements)
	}, config));
	if (initFailure) return yield* new MigratorInitError({ exitCode: initFailure.exitCode });
});
//#endregion
export { EffectPostgresHttpPreparedQuery, EffectPostgresHttpSession, migrateHttp, wrongKind };
