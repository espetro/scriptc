import { entityKind, is } from "../../entity.js";
//#region src/sqlite-core/query-builders/raw.ts
var SQLiteRaw = class {
	prepared;
	sql;
	query;
	static [entityKind] = "SQLiteRaw";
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
	/** Runs the query: the runtime's builder narrows the return type */
	execute(placeholderValues) {
		return this.prepared.execute(placeholderValues);
	}
};
//#endregion
export { SQLiteRaw };
