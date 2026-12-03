import { EffectPostgresHttpPreparedQuery } from "../http/session.js";
import { entityKind } from "../../../entity.js";
import * as Effect from "effect/Effect";
import { EffectDrizzleQueryError } from "../../../effect-core/errors.js";
import * as Cause from "effect/Cause";
import { PgEffectSession } from "../../../pg-core/effect/session.js";
import { buildHttpMulti } from "../../http/utils.js";
//#region src/postgres/effect/neon-http/session.ts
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
var EffectPostgresNeonHttpSession = class extends PgEffectSession {
	client;
	relations;
	options;
	static [entityKind] = "EffectPostgresNeonHttpSession";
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
//#endregion
export { EffectPostgresHttpPreparedQuery, EffectPostgresNeonHttpSession };
