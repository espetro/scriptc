import { PgRelationalQuery } from "../query-builders/query.js";
import { PgRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
//#region src/pg-core/effect/query.ts
var PgEffectRelationalQuery = class extends PgRelationalQuery {
	static [entityKind] = "PgEffectRelationalQueryV2";
};
applyMixins(PgEffectRelationalQuery, [PgRunnableQuery]);
applyEffectWrapper(PgEffectRelationalQuery);
//#endregion
export { PgEffectRelationalQuery };
