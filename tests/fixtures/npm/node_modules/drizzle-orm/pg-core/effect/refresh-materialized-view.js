import { PgRunnableQuery } from "../query-builders/runnable.js";
import { PgRefreshMaterializedView } from "../query-builders/refresh-materialized-view.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
//#region src/pg-core/effect/refresh-materialized-view.ts
var PgEffectRefreshMaterializedView = class extends PgRefreshMaterializedView {
	static [entityKind] = "PgEffectRefreshMaterializedView";
};
applyMixins(PgEffectRefreshMaterializedView, [PgRunnableQuery]);
applyEffectWrapper(PgEffectRefreshMaterializedView);
//#endregion
export { PgEffectRefreshMaterializedView };
