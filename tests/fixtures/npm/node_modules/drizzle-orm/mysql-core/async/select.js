import { MySqlSelectBase } from "../query-builders/select.js";
import { MySqlRunnableQuery } from "../query-builders/runnable.js";
import { MySqlAsyncIterableQuery } from "./iterable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/mysql-core/async/select.ts
var MySqlAsyncSelectBase = class extends MySqlSelectBase {
	static [entityKind] = "MySqlSelect";
};
applyMixins(MySqlAsyncSelectBase, [
	QueryPromise,
	MySqlRunnableQuery,
	MySqlAsyncIterableQuery
]);
//#endregion
export { MySqlAsyncSelectBase };
