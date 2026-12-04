import { PgSelectBase } from "../query-builders/select.js";
import { PgRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
//#region src/pg-core/effect/select.ts
var PgEffectSelectBase = class extends PgSelectBase {
	static [entityKind] = "PgEffectSelectQueryBuilder";
};
applyMixins(PgEffectSelectBase, [PgRunnableQuery]);
applyEffectWrapper(PgEffectSelectBase);
//#endregion
export { PgEffectSelectBase };
