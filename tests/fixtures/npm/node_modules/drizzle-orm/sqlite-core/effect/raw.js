import { entityKind } from "../../entity.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
import { SQLiteRaw } from "../query-builders/raw.js";
//#region src/sqlite-core/effect/raw.ts
var SQLiteEffectRaw = class extends SQLiteRaw {
	static [entityKind] = "SQLiteEffectRaw";
};
applyEffectWrapper(SQLiteEffectRaw);
//#endregion
export { SQLiteEffectRaw };
