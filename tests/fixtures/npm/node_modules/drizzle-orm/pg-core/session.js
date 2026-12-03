import { entityKind, is } from "../entity.js";
import { sql } from "../sql/sql.js";
import { tracer } from "../tracing.js";
import { executePreparedQuery, withSpan } from "../runtime/core.js";
//#region src/pg-core/session.ts
/**
* A prepared query of either runtime. `execute` is written once, over the runtime's {@link QueryRuntime}: the async
* prepared query returns a Promise, the Effect one an Effect
*/
var PgBasePreparedQuery = class {
	executor;
	query;
	mode;
	logger;
	paramsInErrors;
	static [entityKind] = "PgBasePreparedQuery";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	/** @internal */
	mapper;
	constructor(executor, query, mapper, mode, logger, paramsInErrors) {
		this.executor = executor;
		this.query = query;
		this.mode = mode;
		this.logger = logger;
		this.paramsInErrors = paramsInErrors;
		this.mapper = mapper;
	}
	getQuery() {
		return this.query;
	}
	/**
	* Runs the query with values for it's placeholders. A failure of the query fails with the runtime's query error
	* (`DrizzleQueryError` / `EffectDrizzleQueryError`)
	*/
	execute(placeholderValues) {
		return executePreparedQuery(this.runtime, this.query, this.logger, this.paramsInErrors, placeholderValues, this.executor, this.mapper);
	}
};
/**
* A prepared query of either runtime with values for it's placeholders, not run yet: an item of `batch`, `pipeline`
* and `parallel` of the `drizzle-orm/postgres` drivers. Created by the runtime's `bind`.
*/
var PgBoundQuery = class {
	prepared;
	placeholderValues;
	static [entityKind] = "PgBoundQuery";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	constructor(prepared, placeholderValues) {
		this.prepared = prepared;
		this.placeholderValues = placeholderValues;
	}
};
var PgSession = class {
	dialect;
	static [entityKind] = "PgSession";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	constructor(dialect) {
		this.dialect = dialect;
	}
	execute(query) {
		return this.runSQL(query, "raw");
	}
	arrays(query) {
		return this.runSQL(query, "arrays");
	}
	objects(query) {
		return this.runSQL(query, "objects");
	}
	runSQL(query, mode) {
		return withSpan(this.runtime, "drizzle.operation", void 0, () => {
			return tracer.startActiveSpan("drizzle.prepareQuery", () => this.prepareQuery(this.dialect.sqlToQuery(query), mode, false, void 0)).execute();
		});
	}
};
/** @internal The `begin`/`set transaction` modes of `config`: isolation level, access mode, deferrable */
function getTransactionConfigChunks(config) {
	const chunks = [];
	if (config.isolationLevel) chunks.push(`isolation level ${config.isolationLevel}`);
	if (config.accessMode) chunks.push(config.accessMode);
	if (typeof config.deferrable === "boolean") chunks.push(config.deferrable ? "deferrable" : "not deferrable");
	return chunks;
}
/** @internal */
function getTransactionConfigSQL(config) {
	return sql.raw(getTransactionConfigChunks(config).join(" "));
}
/** @internal */
function setTransactionSnapshotSQL(snapshot) {
	return sql`set transaction snapshot ${snapshot}`.inlineParams();
}
/** @internal The statements that apply `config` to a transaction that has already begun */
function getTransactionConfigStatements(dialect, config) {
	const statements = [];
	const chunks = getTransactionConfigChunks(config);
	if (chunks.length) statements.push(`set transaction ${chunks.join(" ")}`);
	if (typeof config.snapshot === "string") statements.push(dialect.sqlToQuery(setTransactionSnapshotSQL(config.snapshot)).sql);
	return statements;
}
function multiValue(prepared, result) {
	const { mapper, mode } = prepared;
	return mapper ? mapper(result.rows) : mode === "raw" ? result : result.rows;
}
/**
* The response of `batch`: one value per statement, in input order
*
* @internal
*/
function mapBatchResults(prepared, results) {
	const response = new Array(results.length);
	for (let i = 0; i < results.length; ++i) response[i] = multiValue(prepared[i], results[i]);
	return response;
}
/**
* The response of `pipeline` and `parallel`: one settled result per statement, in input order. A statement the
* driver rejected, and one whose rows could not be mapped, are both `rejected` with the error `queryError` builds
*
* @internal
*/
function mapSettledResults(prepared, results, queryError) {
	const response = new Array(results.length);
	for (let i = 0; i < results.length; ++i) {
		const result = results[i];
		if (result.status === "rejected") {
			response[i] = {
				status: "rejected",
				reason: queryError(i, result.reason)
			};
			continue;
		}
		try {
			response[i] = {
				status: "fulfilled",
				value: multiValue(prepared[i], result.value)
			};
		} catch (e) {
			response[i] = {
				status: "rejected",
				reason: queryError(i, e)
			};
		}
	}
	return response;
}
//#endregion
export { PgBasePreparedQuery, PgBoundQuery, PgSession, getTransactionConfigChunks, getTransactionConfigSQL, getTransactionConfigStatements, mapBatchResults, mapSettledResults, setTransactionSnapshotSQL };
