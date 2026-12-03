import { MySqlRaw } from "../query-builders/raw.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/mysql-core/async/raw.ts
var MySqlAsyncRaw = class extends MySqlRaw {
	static [entityKind] = "MySqlAsyncRaw";
};
applyMixins(MySqlAsyncRaw, [QueryPromise]);
//#endregion
export { MySqlAsyncRaw };
