import { PgRaw } from "../query-builders/raw.js";
import { entityKind } from "../../entity.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
//#region src/pg-core/effect/raw.ts
var PgEffectRaw = class extends PgRaw {
	static [entityKind] = "PgEffectRaw";
};
applyEffectWrapper(PgEffectRaw);
//#endregion
export { PgEffectRaw };
