import { entityKind, is } from "../entity.js";
import { sql } from "../sql/sql.js";
import { executePreparedQuery } from "../runtime/core.js";
//#region src/mysql-core/session.ts
/**
* A prepared query of either runtime. `execute` is written once, over the runtime's {@link QueryRuntime}: the async
* prepared query returns a Promise, the Effect one an Effect
*/
var MySqlBasePreparedQuery = class {
	executor;
	query;
	mode;
	logger;
	paramsInErrors;
	static [entityKind] = "MySqlBasePreparedQuery";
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
var MySqlSession = class {
	dialect;
	static [entityKind] = "MySqlSession";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	constructor(dialect) {
		this.dialect = dialect;
	}
	execute(query) {
		return this.prepareQuery(this.dialect.sqlToQuery(query), "raw").execute();
	}
	arrays(query) {
		return this.prepareQuery(this.dialect.sqlToQuery(query), "arrays").execute();
	}
	objects(query) {
		return this.prepareQuery(this.dialect.sqlToQuery(query), "objects").execute();
	}
	getSetTransactionSQL(config) {
		const parts = [];
		if (config.isolationLevel) parts.push(`isolation level ${config.isolationLevel}`);
		return parts.length ? sql`set transaction ${sql.raw(parts.join(" "))}` : void 0;
	}
	getStartTransactionSQL(config) {
		const parts = [];
		if (config.withConsistentSnapshot) parts.push("with consistent snapshot");
		if (config.accessMode) parts.push(config.accessMode);
		return parts.length ? sql`start transaction ${sql.raw(parts.join(", "))}` : void 0;
	}
};
//#endregion
export { MySqlBasePreparedQuery, MySqlSession };
