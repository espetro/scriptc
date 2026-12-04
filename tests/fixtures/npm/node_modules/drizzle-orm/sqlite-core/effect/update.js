import { SQLiteRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
import { SQLiteUpdateBase } from "../query-builders/update.js";
//#region src/sqlite-core/effect/update.ts
var SQLiteEffectUpdateBase = class extends SQLiteUpdateBase {
	static [entityKind] = "SQLiteEffectUpdate";
};
applyMixins(SQLiteEffectUpdateBase, [SQLiteRunnableQuery]);
applyEffectWrapper(SQLiteEffectUpdateBase);
//#endregion
export { SQLiteEffectUpdateBase };
