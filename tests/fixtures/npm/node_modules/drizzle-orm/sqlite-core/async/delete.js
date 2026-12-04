import { SQLiteRunnableQuery } from "../query-builders/runnable.js";
import { SQLiteAsyncRunnableQuery } from "./runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
import { SQLiteDeleteBase } from "../query-builders/delete.js";
//#region src/sqlite-core/async/delete.ts
var SQLiteAsyncDeleteBase = class extends SQLiteDeleteBase {
	static [entityKind] = "SQLiteAsyncDelete";
};
applyMixins(SQLiteAsyncDeleteBase, [
	QueryPromise,
	SQLiteRunnableQuery,
	SQLiteAsyncRunnableQuery
]);
//#endregion
export { SQLiteAsyncDeleteBase };
