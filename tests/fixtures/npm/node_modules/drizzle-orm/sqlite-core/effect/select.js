import { SQLiteRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
import { SQLiteSelectBase } from "../query-builders/select.js";
//#region src/sqlite-core/effect/select.ts
var SQLiteEffectSelectBase = class extends SQLiteSelectBase {
	static [entityKind] = "SQLiteEffectSelect";
};
applyMixins(SQLiteEffectSelectBase, [SQLiteRunnableQuery]);
applyEffectWrapper(SQLiteEffectSelectBase);
//#endregion
export { SQLiteEffectSelectBase };
