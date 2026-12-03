import { PgRaw } from "../query-builders/raw.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/pg-core/async/raw.ts
var PgAsyncRaw = class extends PgRaw {
	static [entityKind] = "PgAsyncRaw";
};
applyMixins(PgAsyncRaw, [QueryPromise]);
//#endregion
export { PgAsyncRaw };
