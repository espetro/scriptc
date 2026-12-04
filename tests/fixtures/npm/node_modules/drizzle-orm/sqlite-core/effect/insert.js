import { SQLiteRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
import { SQLiteInsertBase } from "../query-builders/insert.js";
//#region src/sqlite-core/effect/insert.ts
var SQLiteEffectInsertBase = class extends SQLiteInsertBase {
	static [entityKind] = "SQLiteEffectInsert";
};
applyMixins(SQLiteEffectInsertBase, [SQLiteRunnableQuery]);
applyEffectWrapper(SQLiteEffectInsertBase);
//#endregion
export { SQLiteEffectInsertBase };
