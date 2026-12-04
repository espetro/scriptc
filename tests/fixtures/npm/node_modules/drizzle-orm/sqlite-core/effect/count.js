import { entityKind } from "../../entity.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
import { SQLiteCountBuilder } from "../query-builders/count.js";
//#region src/sqlite-core/effect/count.ts
var SQLiteEffectCountBuilder = class extends SQLiteCountBuilder {
	static [entityKind] = "SQLiteEffectCountBuilder";
};
applyEffectWrapper(SQLiteEffectCountBuilder);
//#endregion
export { SQLiteEffectCountBuilder };
