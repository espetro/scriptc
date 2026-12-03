import { PgDeleteBase } from "../query-builders/delete.js";
import { PgRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
//#region src/pg-core/effect/delete.ts
var PgEffectDeleteBase = class extends PgDeleteBase {
	static [entityKind] = "PgEffectDelete";
};
applyMixins(PgEffectDeleteBase, [PgRunnableQuery]);
applyEffectWrapper(PgEffectDeleteBase);
//#endregion
export { PgEffectDeleteBase };
