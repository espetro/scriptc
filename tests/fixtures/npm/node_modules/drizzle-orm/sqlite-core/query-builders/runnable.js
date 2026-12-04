import { entityKind, is } from "../../entity.js";
//#region src/sqlite-core/query-builders/runnable.ts
/**
* @internal
* `prepare`, `run`, `all`, `get`, `values` and `execute` of every runtime's builders, mixed into them (`applyMixins`):
* the common builders also serve the session-less `QueryBuilder`, so they can't have these themselves. They return
* what the session's runtime runs (a value, a Promise or an Effect); each runtime's builder declares their types
*/
var SQLiteRunnableQuery = class {
	static [entityKind] = "SQLiteRunnableQuery";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	prepare() {
		return this._prepare(true);
	}
	run(placeholderValues) {
		return this._prepare().run(placeholderValues);
	}
	all(placeholderValues) {
		return this._prepare().all(placeholderValues);
	}
	get(placeholderValues) {
		return this._prepare().get(placeholderValues);
	}
	values(placeholderValues) {
		return this._prepare().values(placeholderValues);
	}
	execute(placeholderValues) {
		return this._prepare().execute(placeholderValues);
	}
};
//#endregion
export { SQLiteRunnableQuery };
