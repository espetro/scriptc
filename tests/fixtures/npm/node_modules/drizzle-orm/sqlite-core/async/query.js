import { SQLiteRunnableQuery } from "../query-builders/runnable.js";
import { SQLiteAsyncRunnableQuery } from "./runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
import { SQLiteRelationalQuery } from "../query-builders/query.js";
//#region src/sqlite-core/async/query.ts
var SQLiteAsyncRelationalQuery = class extends SQLiteRelationalQuery {
	static [entityKind] = "SQLiteAsyncRelationalQueryV2";
};
var SQLiteSyncRelationalQuery = class extends SQLiteAsyncRelationalQuery {
	static [entityKind] = "SQLiteSyncRelationalQueryV2";
	sync(placeholderValues) {
		return this._prepare().execute(placeholderValues).sync();
	}
};
applyMixins(SQLiteAsyncRelationalQuery, [
	QueryPromise,
	SQLiteRunnableQuery,
	SQLiteAsyncRunnableQuery
]);
//#endregion
export { SQLiteAsyncRelationalQuery, SQLiteSyncRelationalQuery };
