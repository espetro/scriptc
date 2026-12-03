import { MySqlCountBuilder } from "../query-builders/count.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/mysql-core/async/count.ts
var MySqlAsyncCountBuilder = class extends MySqlCountBuilder {
	static [entityKind] = "MySqlAsyncCountBuilder";
};
applyMixins(MySqlAsyncCountBuilder, [QueryPromise]);
//#endregion
export { MySqlAsyncCountBuilder };
