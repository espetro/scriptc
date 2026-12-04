import { PgRelationalQuery } from "../query-builders/query.js";
import { PgRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/pg-core/async/query.ts
var PgAsyncRelationalQuery = class extends PgRelationalQuery {
	static [entityKind] = "PgAsyncRelationalQueryV2";
};
applyMixins(PgAsyncRelationalQuery, [QueryPromise, PgRunnableQuery]);
//#endregion
export { PgAsyncRelationalQuery };
