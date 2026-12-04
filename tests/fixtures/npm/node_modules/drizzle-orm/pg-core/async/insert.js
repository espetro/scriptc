import { PgInsertBase } from "../query-builders/insert.js";
import { PgRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/pg-core/async/insert.ts
var PgAsyncInsertBase = class extends PgInsertBase {
	static [entityKind] = "PgAsyncInsert";
};
applyMixins(PgAsyncInsertBase, [QueryPromise, PgRunnableQuery]);
//#endregion
export { PgAsyncInsertBase };
