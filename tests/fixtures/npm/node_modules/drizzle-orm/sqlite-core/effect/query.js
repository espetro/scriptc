import { SQLiteRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
import { SQLiteRelationalQuery } from "../query-builders/query.js";
//#region src/sqlite-core/effect/query.ts
var SQLiteEffectRelationalQuery = class extends SQLiteRelationalQuery {
	static [entityKind] = "SQLiteEffectRelationalQueryV2";
};
applyMixins(SQLiteEffectRelationalQuery, [SQLiteRunnableQuery]);
applyEffectWrapper(SQLiteEffectRelationalQuery);
//#endregion
export { SQLiteEffectRelationalQuery };
