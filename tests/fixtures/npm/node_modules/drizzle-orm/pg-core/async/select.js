import { PgSelectBase } from "../query-builders/select.js";
import { PgRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/pg-core/async/select.ts
var PgAsyncSelectBase = class extends PgSelectBase {
	static [entityKind] = "PgAsyncSelectQueryBuilder";
};
applyMixins(PgAsyncSelectBase, [QueryPromise, PgRunnableQuery]);
//#endregion
export { PgAsyncSelectBase };
