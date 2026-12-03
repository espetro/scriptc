import { SQLiteRunnableQuery } from "../query-builders/runnable.js";
import { SQLiteAsyncRunnableQuery } from "./runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
import { SQLiteSelectBase } from "../query-builders/select.js";
//#region src/sqlite-core/async/select.ts
var SQLiteAsyncSelectBase = class extends SQLiteSelectBase {
	static [entityKind] = "SQLiteAsyncSelect";
};
applyMixins(SQLiteAsyncSelectBase, [
	QueryPromise,
	SQLiteRunnableQuery,
	SQLiteAsyncRunnableQuery
]);
//#endregion
export { SQLiteAsyncSelectBase };
