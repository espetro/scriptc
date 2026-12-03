import { PgUpdateBase } from "../query-builders/update.js";
import { PgRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
//#region src/pg-core/effect/update.ts
var PgEffectUpdateBase = class extends PgUpdateBase {
	static [entityKind] = "PgEffectUpdate";
};
applyMixins(PgEffectUpdateBase, [PgRunnableQuery]);
applyEffectWrapper(PgEffectUpdateBase);
//#endregion
export { PgEffectUpdateBase };
