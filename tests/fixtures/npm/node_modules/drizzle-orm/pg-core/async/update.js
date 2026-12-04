import { PgUpdateBase } from "../query-builders/update.js";
import { PgRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/pg-core/async/update.ts
var PgAsyncUpdateBase = class extends PgUpdateBase {
	static [entityKind] = "PgAsyncUpdate";
};
applyMixins(PgAsyncUpdateBase, [QueryPromise, PgRunnableQuery]);
//#endregion
export { PgAsyncUpdateBase };
