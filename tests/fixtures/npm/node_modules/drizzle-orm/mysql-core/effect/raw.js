import { MySqlRaw } from "../query-builders/raw.js";
import { entityKind } from "../../entity.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
//#region src/mysql-core/effect/raw.ts
var MySqlEffectRaw = class extends MySqlRaw {
	static [entityKind] = "MySqlEffectRaw";
};
applyEffectWrapper(MySqlEffectRaw);
//#endregion
export { MySqlEffectRaw };
