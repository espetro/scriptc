import { PgDeleteBase } from "../query-builders/delete.js";
import { PgRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/pg-core/async/delete.ts
var PgAsyncDeleteBase = class extends PgDeleteBase {
	static [entityKind] = "PgAsyncDelete";
};
applyMixins(PgAsyncDeleteBase, [QueryPromise, PgRunnableQuery]);
//#endregion
export { PgAsyncDeleteBase };
