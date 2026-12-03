import { buildHttpMulti } from "./utils.js";
import { entityKind } from "../../entity.js";
import { DrizzleQueryError } from "../../errors.js";
import { NoopLogger } from "../../logger.js";
import { PgAsyncPreparedQuery, PgAsyncSession } from "../../pg-core/async/session.js";
import { mapBatchResults, mapSettledResults } from "../../pg-core/session.js";
//#region src/postgres/http/session.ts
var PostgresHttpSession = class extends PgAsyncSession {
	client;
	options;
	static [entityKind] = "PostgresHttpSession";
	logger;
	constructor(client, dialect, _relations, options = {}) {
		super(dialect);
		this.client = client;
		this.options = options;
		this.logger = options.logger ?? new NoopLogger();
	}
	prepareQuery(query, mode, _name, mapper, shape) {
		const executor = async (params) => {
			const q = mode === "arrays" ? this.client.query(query.sql, params ?? [], {
				mode: "array",
				shape
			}) : this.client.query(query.sql, params ?? [], {
				mode: "object",
				shape
			});
			if (mode === "raw") return q;
			return q.then((r) => r.rows);
		};
		return new PostgresHttpPreparedQuery(executor, query, mapper, mode, this.logger, shape, this.options.paramsInErrors);
	}
	/** Atomic: runs all queries in one transaction, in a single request */
	async batch(queries, options) {
		const { prepared, built } = buildHttpMulti(queries);
		return this.client.batch(built, options).catch((e) => {
			const index = e?.failedQueryIndex;
			const query = typeof index === "number" ? prepared[index] : void 0;
			if (!query) throw e;
			throw httpQueryError(query, e, this.options.paramsInErrors);
		}).then((results) => mapBatchResults(prepared, results));
	}
	/**
	* Non-atomic: pipelines all queries in a single request, each in it's own autocommit
	*
	* Never throws on a query failure: resolves with one `PromiseSettledResult` per query, in input order
	*/
	async pipeline(queries, options) {
		const { prepared, built } = buildHttpMulti(queries);
		return this.client.pipeline(built, options).then((results) => mapSettledResults(prepared, results, (i, cause) => httpQueryError(prepared[i], cause, this.options.paramsInErrors)));
	}
	/**
	* Non-atomic: sends every query as it's own concurrent request
	*
	* Never throws on a query failure: resolves with one `PromiseSettledResult` per query, in input order
	*/
	async parallel(queries, options) {
		const { prepared, built } = buildHttpMulti(queries);
		return this.client.parallel(built, options).then((results) => mapSettledResults(prepared, results, (i, cause) => httpQueryError(prepared[i], cause, this.options.paramsInErrors)));
	}
	async transaction(_transaction, _config) {
		throw new Error("No interactive transactions support in postgres HTTP drivers. Use `db.batch(...)` for an atomic set of statements, or a wire-protocol driver (`postgres`, `postgres/neon-ws`, `postgres/cf`, `postgres/deno`) for interactive transactions");
	}
};
/** @internal */
function httpQueryError(prepared, cause, paramsInErrors) {
	const { sql, params } = prepared.getQuery();
	return new DrizzleQueryError(sql, paramsInErrors ? params : void 0, cause);
}
var PostgresHttpPreparedQuery = class extends PgAsyncPreparedQuery {
	shape;
	static [entityKind] = "PostgresHttpPreparedQuery";
	constructor(executor, query, mapper, mode, logger, shape, paramsInErrors) {
		super(executor, query, mapper, mode, logger, paramsInErrors);
		this.shape = shape;
	}
};
//#endregion
export { PostgresHttpPreparedQuery, PostgresHttpSession, httpQueryError };
