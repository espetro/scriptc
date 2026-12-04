import { buildHttpMulti } from "../http/utils.js";
import { PostgresHttpPreparedQuery, httpQueryError } from "../http/session.js";
import { entityKind } from "../../entity.js";
import { NoopLogger } from "../../logger.js";
import { PgAsyncSession } from "../../pg-core/async/session.js";
import { mapBatchResults, mapSettledResults } from "../../pg-core/session.js";
//#region src/postgres/neon-http/session.ts
var PostgresNeonHttpSession = class extends PgAsyncSession {
	client;
	options;
	static [entityKind] = "PostgresNeonHttpSession";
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
		return this.client.transaction(built, options).then((results) => mapBatchResults(prepared, results));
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
//#endregion
export { PostgresNeonHttpSession };
