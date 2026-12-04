import { MySqlRunnableQuery } from "../query-builders/runnable.js";
import { MySqlAsyncIterableQuery } from "./iterable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
import { MySqlDeleteBase } from "../query-builders/delete.js";
//#region src/mysql-core/async/delete.ts
var MySqlAsyncDeleteBase = class extends MySqlDeleteBase {
	static [entityKind] = "MySqlAsyncDelete";
};
applyMixins(MySqlAsyncDeleteBase, [
	QueryPromise,
	MySqlRunnableQuery,
	MySqlAsyncIterableQuery
]);
//#endregion
export { MySqlAsyncDeleteBase };
