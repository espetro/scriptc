import { DrizzleSQLiteConfig } from "../utils.js";
import { AnyRelations, EmptyRelations } from "../../relations.js";
//#region src/sqlite-core/effect/utils.d.ts
type EffectDrizzleSQLiteConfig<TRelations extends AnyRelations = EmptyRelations> = Omit<DrizzleSQLiteConfig<TRelations>, 'logger'>;
//#endregion
export { EffectDrizzleSQLiteConfig };