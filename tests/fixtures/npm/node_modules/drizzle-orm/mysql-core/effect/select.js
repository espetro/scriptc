import { MySqlSelectBase } from "../query-builders/select.js";
import { MySqlRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
//#region src/mysql-core/effect/select.ts
var MySqlEffectSelectBase = class extends MySqlSelectBase {
	static [entityKind] = "MySqlEffectSelectQueryBuilder";
};
applyMixins(MySqlEffectSelectBase, [MySqlRunnableQuery]);
applyEffectWrapper(MySqlEffectSelectBase);
//#endregion
export { MySqlEffectSelectBase };
