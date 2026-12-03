import { entityKind, is } from "../../entity.js";
//#region src/pg-core/query-builders/raw.ts
var PgRaw = class {
	prepared;
	sql;
	query;
	static [entityKind] = "PgRaw";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	constructor(prepared, sql, query) {
		this.prepared = prepared;
		this.sql = sql;
		this.query = query;
	}
	getSQL() {
		return this.sql;
	}
	getQuery() {
		return this.query;
	}
	/** @internal */
	_prepare() {
		return this.prepared;
	}
	/**
	* Runs the query and returns a Promise of the result, with values for any `sql.placeholder()` it contains.
	*
	* Eager: the query is sent as soon as `execute` is called, whether or not the Promise is awaited. The builder
	* itself is lazy: awaiting it runs it the same way, and passing it to a batch runs it there instead.
	*/
	execute(placeholderValues) {
		return this.prepared.execute(placeholderValues);
	}
};
//#endregion
export { PgRaw };
