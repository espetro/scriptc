import { entityKind, is } from "../entity.js";
import { executePreparedQuery } from "../runtime/core.js";
//#region src/sqlite-core/session.ts
/**
* A prepared query of every runtime. `run`, `all`, `get`, `values` are written once, over the runtime's
* {@link QueryRuntime}: sync drivers' prepared queries return values, async ones Promises, Effect ones Effects
*/
var SQLitePreparedQuery = class {
	executors;
	query;
	mode;
	logger;
	paramsInErrors;
	static [entityKind] = "SQLiteBasePreparedQuery";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	/** @internal */
	mapper;
	/** @internal */
	executeMethod;
	constructor(executeMethod, executors, query, mapper, mode, logger, paramsInErrors) {
		this.executors = executors;
		this.query = query;
		this.mode = mode;
		this.logger = logger;
		this.paramsInErrors = paramsInErrors;
		this.mapper = mapper;
		this.executeMethod = executeMethod;
	}
	getQuery() {
		return this.query;
	}
	run(placeholderValues) {
		const { executors } = this;
		return executePreparedQuery(this.runtime, this.query, this.logger, this.paramsInErrors, placeholderValues, (params) => executors.run(params), void 0);
	}
	all(placeholderValues) {
		const { executors } = this;
		return executePreparedQuery(this.runtime, this.query, this.logger, this.paramsInErrors, placeholderValues, (params) => executors.all(params), this.mapper);
	}
	get(placeholderValues) {
		const { executors, mapper } = this;
		return executePreparedQuery(this.runtime, this.query, this.logger, this.paramsInErrors, placeholderValues, (params) => executors.get(params), (row) => row ? mapper ? mapper([row])[0] : row : void 0);
	}
	values(placeholderValues) {
		const { executors } = this;
		return executePreparedQuery(this.runtime, this.query, this.logger, this.paramsInErrors, placeholderValues, (params) => executors.all(params), void 0);
	}
	execute(placeholderValues) {
		return this[this.executeMethod](placeholderValues);
	}
};
var SQLiteSession = class {
	dialect;
	static [entityKind] = "SQLiteSession";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	constructor(dialect) {
		this.dialect = dialect;
	}
	run(query) {
		return this.prepareQuery(this.dialect.sqlToQuery(query), "raw", false, "run").run();
	}
	objects(query) {
		return this.prepareQuery(this.dialect.sqlToQuery(query), "objects", false, "all").all();
	}
	object(query) {
		return this.prepareQuery(this.dialect.sqlToQuery(query), "objects", false, "get").get();
	}
	arrays(query) {
		return this.prepareQuery(this.dialect.sqlToQuery(query), "arrays", false, "all").all();
	}
	array(query) {
		return this.prepareQuery(this.dialect.sqlToQuery(query), "arrays", false, "get").get();
	}
};
//#endregion
export { SQLitePreparedQuery, SQLiteSession };
