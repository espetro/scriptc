import { MySqlRunnableQuery } from "../query-builders/runnable.js";
import { MySqlAsyncIterableQuery } from "./iterable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
import { MySqlUpdateBase } from "../query-builders/update.js";
//#region src/mysql-core/async/update.ts
var MySqlAsyncUpdateBase = class extends MySqlUpdateBase {
	static [entityKind] = "MySqlAsyncUpdate";
};
applyMixins(MySqlAsyncUpdateBase, [
	QueryPromise,
	MySqlRunnableQuery,
	MySqlAsyncIterableQuery
]);
//#endregion
export { MySqlAsyncUpdateBase };
