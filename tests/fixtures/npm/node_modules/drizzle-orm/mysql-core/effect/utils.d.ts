import { DrizzleMySqlConfig } from "../utils.js";
import { AnyRelations, EmptyRelations } from "../../relations.js";
//#region src/mysql-core/effect/utils.d.ts
type EffectDrizzleMySqlConfig<TRelations extends AnyRelations = EmptyRelations> = Omit<DrizzleMySqlConfig<TRelations>, 'logger'>;
//#endregion
export { EffectDrizzleMySqlConfig };