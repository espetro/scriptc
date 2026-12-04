import { MySqlRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { MySqlInsertBase } from "../query-builders/insert.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
//#region src/mysql-core/effect/insert.ts
var MySqlEffectInsertBase = class extends MySqlInsertBase {
	static [entityKind] = "MySqlEffectInsert";
};
applyMixins(MySqlEffectInsertBase, [MySqlRunnableQuery]);
applyEffectWrapper(MySqlEffectInsertBase);
//#endregion
export { MySqlEffectInsertBase };
