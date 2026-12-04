import { MySqlRelationalQuery } from "../query-builders/query.js";
import { MySqlRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { applyEffectWrapper } from "../../effect-core/query-effect.js";
//#region src/mysql-core/effect/query.ts
var MySqlEffectRelationalQuery = class extends MySqlRelationalQuery {
	static [entityKind] = "MySqlEffectRelationalQueryV2";
};
applyMixins(MySqlEffectRelationalQuery, [MySqlRunnableQuery]);
applyEffectWrapper(MySqlEffectRelationalQuery);
//#endregion
export { MySqlEffectRelationalQuery };
