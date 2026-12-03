import { PgCountBuilder } from "../query-builders/count.js";
import { entityKind } from "../../entity.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
//#region src/pg-core/effect/count.ts
var PgEffectCountBuilder = class extends PgCountBuilder {
	static [entityKind] = "PgEffectCountBuilder";
};
applyEffectWrapper(PgEffectCountBuilder);
//#endregion
export { PgEffectCountBuilder };
