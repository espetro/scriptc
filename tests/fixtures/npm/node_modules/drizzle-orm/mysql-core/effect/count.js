import { MySqlCountBuilder } from "../query-builders/count.js";
import { entityKind } from "../../entity.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
//#region src/mysql-core/effect/count.ts
var MySqlEffectCountBuilder = class extends MySqlCountBuilder {
	static [entityKind] = "MySqlEffectCountBuilder";
};
applyEffectWrapper(MySqlEffectCountBuilder);
//#endregion
export { MySqlEffectCountBuilder };
