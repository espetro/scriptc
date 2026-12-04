import { SQLiteRunnableQuery } from "../query-builders/runnable.js";
import { SQLiteAsyncRunnableQuery } from "./runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
import { SQLiteInsertBase } from "../query-builders/insert.js";
//#region src/sqlite-core/async/insert.ts
var SQLiteAsyncInsertBase = class extends SQLiteInsertBase {
	static [entityKind] = "SQLiteAsyncInsert";
};
applyMixins(SQLiteAsyncInsertBase, [
	QueryPromise,
	SQLiteRunnableQuery,
	SQLiteAsyncRunnableQuery
]);
//#endregion
export { SQLiteAsyncInsertBase };
