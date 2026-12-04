import { SQLiteRunnableQuery } from "../query-builders/runnable.js";
import { SQLiteAsyncRunnableQuery } from "./runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
import { SQLiteUpdateBase } from "../query-builders/update.js";
//#region src/sqlite-core/async/update.ts
var SQLiteAsyncUpdateBase = class extends SQLiteUpdateBase {
	static [entityKind] = "SQLiteAsyncUpdate";
};
applyMixins(SQLiteAsyncUpdateBase, [
	QueryPromise,
	SQLiteRunnableQuery,
	SQLiteAsyncRunnableQuery
]);
//#endregion
export { SQLiteAsyncUpdateBase };
