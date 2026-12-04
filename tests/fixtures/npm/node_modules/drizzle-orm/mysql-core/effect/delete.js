import { MySqlRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { MySqlDeleteBase } from "../query-builders/delete.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
//#region src/mysql-core/effect/delete.ts
var MySqlEffectDeleteBase = class extends MySqlDeleteBase {
	static [entityKind] = "MySqlEffectDelete";
};
applyMixins(MySqlEffectDeleteBase, [MySqlRunnableQuery]);
applyEffectWrapper(MySqlEffectDeleteBase);
//#endregion
export { MySqlEffectDeleteBase };
