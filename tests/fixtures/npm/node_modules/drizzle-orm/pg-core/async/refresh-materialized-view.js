import { PgRunnableQuery } from "../query-builders/runnable.js";
import { PgRefreshMaterializedView } from "../query-builders/refresh-materialized-view.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/pg-core/async/refresh-materialized-view.ts
var PgAsyncRefreshMaterializedView = class extends PgRefreshMaterializedView {
	static [entityKind] = "PgAsyncRefreshMaterializedView";
};
applyMixins(PgAsyncRefreshMaterializedView, [QueryPromise, PgRunnableQuery]);
//#endregion
export { PgAsyncRefreshMaterializedView };
