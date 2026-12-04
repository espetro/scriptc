import { SQLiteRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
import { SQLiteDeleteBase } from "../query-builders/delete.js";
//#region src/sqlite-core/effect/delete.ts
var SQLiteEffectDeleteBase = class extends SQLiteDeleteBase {
	static [entityKind] = "SQLiteEffectDelete";
};
applyMixins(SQLiteEffectDeleteBase, [SQLiteRunnableQuery]);
applyEffectWrapper(SQLiteEffectDeleteBase);
//#endregion
export { SQLiteEffectDeleteBase };
