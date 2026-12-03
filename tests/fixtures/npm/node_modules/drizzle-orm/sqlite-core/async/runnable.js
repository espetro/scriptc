import { entityKind, is } from "../../entity.js";
//#region src/sqlite-core/async/runnable.ts
/**
* @internal
* `execute` of the async runtime's builders, mixed in after `SQLiteRunnableQuery`: it always resolves as a Promise,
* also for sync drivers, whose prepared queries run as `ExecuteResultSync`
*/
var SQLiteAsyncRunnableQuery = class {
	static [entityKind] = "SQLiteAsyncRunnableQuery";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	async execute(placeholderValues) {
		return this._prepare().execute(placeholderValues);
	}
};
//#endregion
export { SQLiteAsyncRunnableQuery };
