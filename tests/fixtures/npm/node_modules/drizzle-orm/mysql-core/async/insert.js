import { MySqlRunnableQuery } from "../query-builders/runnable.js";
import { MySqlAsyncIterableQuery } from "./iterable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
import { MySqlInsertBase } from "../query-builders/insert.js";
//#region src/mysql-core/async/insert.ts
var MySqlAsyncInsertBase = class extends MySqlInsertBase {
	static [entityKind] = "MySqlAsyncInsert";
};
applyMixins(MySqlAsyncInsertBase, [
	QueryPromise,
	MySqlRunnableQuery,
	MySqlAsyncIterableQuery
]);
//#endregion
export { MySqlAsyncInsertBase };
