import { PgCountBuilder } from "../query-builders/count.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/pg-core/async/count.ts
var PgAsyncCountBuilder = class extends PgCountBuilder {
	static [entityKind] = "PgAsyncCountBuilder";
};
applyMixins(PgAsyncCountBuilder, [QueryPromise]);
//#endregion
export { PgAsyncCountBuilder };
