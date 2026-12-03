import { PgInsertBase } from "../query-builders/insert.js";
import { PgRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
//#region src/pg-core/effect/insert.ts
var PgEffectInsertBase = class extends PgInsertBase {
	static [entityKind] = "PgEffectInsert";
};
applyMixins(PgEffectInsertBase, [PgRunnableQuery]);
applyEffectWrapper(PgEffectInsertBase);
//#endregion
export { PgEffectInsertBase };
