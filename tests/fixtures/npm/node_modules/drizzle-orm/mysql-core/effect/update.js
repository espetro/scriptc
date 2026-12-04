import { MySqlRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { MySqlUpdateBase } from "../query-builders/update.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
//#region src/mysql-core/effect/update.ts
var MySqlEffectUpdateBase = class extends MySqlUpdateBase {
	static [entityKind] = "MySqlEffectUpdate";
};
applyMixins(MySqlEffectUpdateBase, [MySqlRunnableQuery]);
applyEffectWrapper(MySqlEffectUpdateBase);
//#endregion
export { MySqlEffectUpdateBase };
